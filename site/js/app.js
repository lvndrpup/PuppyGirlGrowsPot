// The calculator page: loads a nutrient line, builds everything from it, remembers the visitor's setup.
import { TAP_CA_SHARE, TAP_MG_SHARE, softWaterNeedsCalmag, toLitres, toGallons, cleanVolume, scaledDose, tapReduction, weekDoses, extraDoses, clashNotes, neededDose, mixOrderWith, estimatedPpm, npk, mixText, topUpSteps, targetsWithExtras, fromScale, fmtPpm, fmtPpmRange, ppmNumber } from './calc.js';
import { loadSettings, saveSettings, savedLineId } from './settings.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter((k) => k !== null && k !== undefined));
  return node;
};
const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, parent) => {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent?.append(node);
  return node;
};
const round = (n, dp = 1) => (Math.round(n * 10 ** dp) / 10 ** dp).toString();
const fmtMl = (ml) => (ml >= 100 ? round(ml, 0) : ml >= 10 ? round(ml, 1) : round(ml, 2));
const phRange = ([lo, hi]) => `${lo.toFixed(1)}–${hi.toFixed(1)}`;
const weekName = (w) => `${w.stage === 'grow' ? 'Grow' : 'Bloom'} week ${w.label.slice(1)}`;
// N, P and K series colours, checked for colour-blind separation.
const NPK = [['N', '#0f9b7a'], ['P', '#6d4fd8'], ['K', '#d9721c']];
const STAGES = { grow: ['GROW', '#63d7be'], bloom: ['BLOOM', '#ff9fc8'] };
// Rough starting PPMs for the water quick picks.
const WATER = [[12, 'RO'], [100, 'soft tap'], [300, 'hard tap']];
const CALMAG_SOURCES = [
  { label: 'CANNA: cal-mag is for soft water', href: 'https://www.canna-uk.com/calmag-agent' },
  { label: 'GH: CALiMAGic is critical with RO or very soft water', href: 'https://generalhydroponics.com/products/gh-calimagic' },
];

let line;
let media; // growing media from data/media.json, keyed by id
let extras; // bottles for any line, from data/extras.json, keyed by id
let watering; // drain to waste or recirculating, from data/watering.json, keyed by id
let settings;
const done = new Set(); // ingredients ticked off tonight; not remembered between visits
let justTicked = null; // the one just ticked, which gets a sparkle once
let topupDoses; // this week's line and extra doses, kept so the top-up card can redraw on its own
let copyText = ''; // tonight's mix as text, rebuilt with the checklist so the two always match
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const store = storage ?? { getItem: () => null, setItem: () => {} };

async function loadJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

function showError(message) {
  const box = $('error');
  box.textContent = message;
  box.hidden = false;
  document.querySelectorAll('main > :not(#error)').forEach((n) => { n.hidden = true; });
}

// ---------- state ----------

const onSet = () => new Set(Object.entries(settings.on[line.id]).filter(([, v]) => v).map(([id]) => id));
const amount = (mlPerGal) => scaledDose(mlPerGal, settings.volume, settings.unit);
const gallons = () => (settings.unit === 'gal' ? settings.volume : toGallons(settings.volume));
const volumeText = () => `${round(settings.volume, 2)} ${settings.unit}`;
const medium = () => media[settings.medium];
/** How the solution is used: the medium's own way if it has one (DWC is always recirculating), else the visitor's pick. */
const wateringNow = () => watering[medium().watering ?? settings.watering];
const bottle = (id) => line.products[id] ?? extras[id];
const withExtras = () => ({ ...line, products: { ...line.products, ...extras } });
const mixOrder = () => mixOrderWith(line, extras, settings.extras);
// PPM as the visitor's meter reads it; every PPM in the data and settings is on the 500 scale.
const P = (ppm) => fmtPpm(ppm, settings.ppmScale);
/** This week's targets for the chosen feed: the line's own, or its schedule's (nutrient-lines spec). */
// PPM the switched-on every-fill extras add each week; the targets include it.
const extraPpm = () => estimatedPpm(withExtras(), extraDoses(line, extras, settings.extras), 0);
const targets = () => targetsWithExtras(line, settings.intensity, extras, settings.extras);
const R = (range) => fmtPpmRange(range, settings.ppmScale);
const calmagIds = () => Object.entries(line.products).filter(([, p]) => p.calmag).map(([id]) => id);

function update(focusWeek = false) {
  // Rebuilt controls carry a data-key so keyboard focus survives the redraw.
  const key = document.activeElement?.dataset?.key;
  saveSettings(settings, store);
  const lineDoses = weekDoses(line, settings.intensity, onSet(), {
    startPpm: settings.startPpm, tapAdjust: settings.tapAdjust, strength: settings.strength,
  });
  const extraMap = extraDoses(line, extras, settings.extras);
  const doses = { ...lineDoses, ...extraMap };
  topupDoses = { line: lineDoses, extra: extraMap };
  // A line that publishes no PPM (nutrient-lines spec) gets no estimate or targets, only mL.
  const ppm = line.noPpm ? null : estimatedPpm(withExtras(), doses, settings.startPpm);
  renderWeekChart(ppm, doses);
  renderFeed();
  renderGrow();
  renderNotes();
  renderMix(doses, ppm);
  // Extras with a label analysis count toward N-P-K; the rest (inoculants, flush) aren't nutrients.
  renderNpk({ ...lineDoses, ...Object.fromEntries(Object.entries(extraMap).filter(([id]) => extras[id].analysis)) });
  renderWater();
  renderTopUp();
  renderIngredients();
  renderFullChart(doses, ppm);
  if (focusWeek) $('weekChart').querySelector(`[data-week="${settings.week}"]`)?.focus();
  else if (key) document.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus();
}

function pickWeek(i, focus) {
  settings.week = i;
  done.clear();
  update(focus);
}

function chips(host, options, isOn, choose) {
  $(host).replaceChildren(...options.map(([label, value]) => {
    const b = el('button', { type: 'button', textContent: label });
    b.dataset.key = `${host}:${label}`;
    b.setAttribute('aria-pressed', String(isOn(value)));
    b.addEventListener('click', () => { choose(value); update(); });
    return b;
  }));
}

// ---------- week chart: the week picker ----------

function roundedBar(x, y, w, h, r) {
  r = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

function renderWeekChart(ppm, doses) {
  const weeks = line.weeks;
  const w = weeks[settings.week];
  $('wkName').textContent = weekName(w);
  $('wkSub').textContent = `· ${w.name}`;

  const root = $('weekChart');
  root.replaceChildren();
  // No PPM: the bars are each week's mL per gallon, with no target.
  const tg = ppm ? targets() : null;
  const vals = ppm ?? weeks.map((_, i) => Object.values(doses).reduce((s, d) => s + d[i], 0));
  const max = Math.max(...(tg ?? []).map((t) => t[1]), ...vals, 1) * 1.12;
  const about = (i) => (tg ? `about ${P(vals[i])}, target ${R(tg[i])}` : `${round(vals[i], 1)} mL per gallon`);
  root.setAttribute('aria-label', tg ? 'Weeks: target PPM and your mix' : 'Weeks: mL per gallon in your mix');
  $('lgMix').textContent = tg ? 'your mix (estimate)' : 'mL per gallon in your mix';
  $('lgTarget').hidden = $('lgOff').hidden = !tg;
  const GAP = 8;
  const nGrow = weeks.filter((wk) => wk.stage === 'grow').length;
  const colW = (330 - GAP) / weeks.length;
  const cx = (i) => i * colW + (i >= nGrow ? GAP : 0);
  const TOP = 20, H = 86, BASE = TOP + H;
  const y = (v) => BASE - (v / max) * H;

  for (const [stage, [label, colour]] of Object.entries(STAGES)) {
    const idx = weeks.map((wk, i) => (wk.stage === stage ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) continue;
    const x0 = cx(idx[0]), x1 = cx(idx.at(-1)) + colW, mid = (x0 + x1) / 2, pw = label.length * 7.5 + 16;
    svg('rect', { x: x0, y: TOP - 4, width: x1 - x0, height: H + 4, rx: 6, fill: colour, 'fill-opacity': 0.22 }, root);
    svg('path', { d: `M${x0 + 2},17 V10 H${x1 - 2} V17`, fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.35 }, root);
    svg('rect', { x: mid - pw / 2, y: 1, width: pw, height: 17, rx: 8.5, fill: colour, stroke: 'currentColor', 'stroke-width': 1.5 }, root);
    svg('text', { x: mid, y: 13.5, 'text-anchor': 'middle', 'font-weight': 900, 'font-size': 10, 'letter-spacing': 2.5 }, root).textContent = label;
  }

  // Phase names under the week numbers, one per run of same-named weeks.
  const short = (n) => n.toLowerCase().replace(' / clone', '').replace(/ (growth|bloom)$/, '');
  let lastRight = -Infinity; // where the last phase name drawn ends
  for (let i = 0; i < weeks.length;) {
    let j = i;
    while (j + 1 < weeks.length && weeks[j + 1].name === weeks[i].name && weeks[j + 1].stage === weeks[i].stage) j++;
    const x0 = cx(i) + 1, x1 = cx(j) + colW - 1;
    svg('path', { d: `M${x0},${BASE + 20} H${x1}`, stroke: 'currentColor', 'stroke-opacity': 0.3 }, root);
    // Too wide for its columns ("generative ii" under one week): drop "(days …)", then shorten "generative" before a
    // numeral. A name that would still run into the one before it is left out; each week's title has it in full.
    let nm = short(weeks[i].name);
    if (nm.length * 4.4 > x1 - x0) nm = nm.replace(/ \(.*\)$/, '');
    if (nm.length * 4.4 > x1 - x0) nm = nm.replace(/^(\w{3})\w+(?= [ivx]+$)/, '$1');
    const mid = (x0 + x1) / 2, half = (nm.length * 4.4) / 2;
    if (mid - half >= lastRight + 2) {
      svg('text', { x: mid, y: BASE + 30, 'text-anchor': 'middle', 'font-size': 8, opacity: 0.8 }, root).textContent = nm;
      lastRight = mid + half;
    }
    i = j + 1;
  }

  weeks.forEach((wk, i) => {
    const x = cx(i), sel = i === settings.week, v = vals[i], [lo, hi] = tg?.[i] ?? [-Infinity, Infinity];
    const g = svg('g', {
      role: 'button', tabindex: 0, 'data-week': i, 'aria-pressed': String(sel),
      'aria-label': `${weekName(wk)}, ${wk.name}, ${about(i)}`,
    }, root);
    if (tg) svg('rect', { x: x + 3, y: y(hi), width: colW - 6, height: Math.max(2, y(lo) - y(hi)), rx: 3, fill: '#a391f7', 'fill-opacity': 0.35 }, g);
    svg('path', { d: roundedBar(x + colW * 0.32, y(v), colW * 0.36, BASE - y(v), 4), fill: 'currentColor' }, g);
    if (v < lo || v > hi) {
      svg('text', { x: x + colW / 2, y: y(Math.max(v, hi)) - 3, 'text-anchor': 'middle', 'font-size': 8, class: 'off' }, g).textContent = v > hi ? '▲' : '▼';
    }
    svg('text', { x: x + colW / 2, y: BASE + 13, 'text-anchor': 'middle', 'font-weight': sel ? 800 : 400, 'font-size': sel ? 11 : 9 }, g).textContent = wk.label.slice(1);
    if (sel) svg('rect', { x: x + 1, y: TOP - 6, width: colW - 2, height: H + 23, rx: 6, fill: 'none', class: 'sel' }, g);
    svg('title', {}, g).textContent = `${weekName(wk)} · ${wk.name}\n${about(i)}`;
    svg('rect', { class: 'hit', x, y: 0, width: colW, height: BASE + 34 }, g);
    g.addEventListener('click', () => pickWeek(i, false));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickWeek(i, true); }
    });
  });
  svg('line', { x1: 0, x2: 330, y1: BASE, y2: BASE, stroke: 'currentColor', 'stroke-opacity': 0.3 }, root);
}

// ---------- feed: strength, nudge, water ----------

function renderFeed() {
  chips('ints', ['light', 'medium', 'aggressive'].filter((v) => line.schedules[v]).map((v) => [v, v]),
    (v) => v === settings.intensity, (v) => { settings.intensity = v; done.clear(); });
  const guide = line.feedGuide?.[settings.intensity];
  $('feedGuide').hidden = !guide;
  $('feedGuide').textContent = guide ?? '';
  $('strength').textContent = `${settings.strength}%`;
  $('cooler').disabled = settings.strength <= 50;
  $('hotter').disabled = settings.strength >= 150;
  chips('vols', [['1 L', [1, 'L']], ['1 gal', [1, 'gal']], ['5 gal', [5, 'gal']], ['mine', [settings.bucket, settings.bucketUnit]]],
    ([v, u]) => v === settings.volume && u === settings.unit, ([v, u]) => { settings.volume = v; settings.unit = u; });
  const bucket = $('bucket');
  if (document.activeElement !== bucket) bucket.value = settings.bucket;
  $('bucketUnit').value = settings.bucketUnit;
  $('volTxt').textContent = `for ${round(gallons(), 2)} gal · ${round(toLitres(gallons()), 1)} L`;
}

// ---------- tonight's mix ----------

/** A little sparkle that pops over a ticked box and fades (none for reduced motion). */
function sparkle(item) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = item.querySelector('.box');
  const img = el('img', { className: 'sparkle', src: 'icons/icon-sparkle.png', alt: '', width: 128, height: 128 });
  img.style.top = `${item.offsetTop + item.offsetHeight / 2}px`;
  img.style.left = `${box.offsetLeft + box.offsetWidth / 2}px`;
  img.addEventListener('animationend', () => img.remove());
  $('list').append(img);
}

function renderMix(doses, ppm) {
  const w = settings.week;
  const [lo, hi] = ppm ? targets()[w] : [0, 0];
  const v = ppm?.[w] ?? 0;
  $('gauge').hidden = $('ppmTxt').parentElement.hidden = !ppm;

  const gauge = $('gauge');
  gauge.replaceChildren();
  const max = Math.max(hi * 1.4, v * 1.05) || 1; // 0 when the line has no PPM and the gauge is hidden
  const gx = (n) => Math.min(330, (n / max) * 330);
  svg('rect', { x: 0, y: 10, width: 330, height: 12, rx: 6, fill: 'currentColor', 'fill-opacity': 0.1 }, gauge);
  svg('rect', { x: gx(lo), y: 10, width: Math.max(2, gx(hi) - gx(lo)), height: 12, fill: '#0f9b7a', 'fill-opacity': 0.45 }, gauge);
  svg('path', { d: `M${gx(v)},8 l-6,-8 h12 z`, fill: 'currentColor', stroke: '#fff', 'stroke-width': 2 }, gauge);
  svg('rect', { x: gx(v) - 1.5, y: 7, width: 3, height: 18, fill: 'currentColor' }, gauge);
  gauge.setAttribute('aria-label', `About ${P(v)} against a target of ${R([lo, hi])}`);
  $('ppmTxt').textContent = `≈ ${P(v)} ${v < lo ? '↓ under' : v > hi ? '↑ over' : '✓ on target'}`;
  $('ppmTarget').textContent = `target ${R([lo, hi])}`;
  // Some charts' targets include a set starting water: say so when the visitor's water is softer.
  $('ppmHint').textContent = line.noPpm ? line.noPpm : line.waterPpm > settings.startPpm
    ? `${line.name}'s targets assume your water is about ${P(line.waterPpm)} before nutrients, and yours is ${P(settings.startPpm)}, so the estimate reads about ${P(line.waterPpm - settings.startPpm)} low. See the grow notes.`
    : '';

  // The colour bar splits the PPM, or the mL when the line has no PPM.
  const ppmOf = (id) => doses[id][w] * (ppm ? bottle(id).ppmPerMlGal ?? 0 : 1);
  $('comp').setAttribute('aria-label', ppm ? 'Share of the PPM by bottle' : 'Share of the mix by bottle');
  const total = Object.keys(doses).reduce((s, id) => s + ppmOf(id), 0);
  $('comp').replaceChildren(...mixOrder().filter((id) => doses[id]?.[w] > 0).map((id) => {
    const share = ppmOf(id) / (total || 1);
    return el('i', { style: `flex:${share};background:${bottle(id).color}`, title: `${bottle(id).name}: ${Math.round(share * 100)}% of the ${ppm ? 'PPM' : 'mix'}` });
  }));

  // Uncut cal-mag doses, so the mix can show what the hard-water cut took off.
  const full = settings.tapAdjust ? weekDoses(line, settings.intensity, onSet(), { startPpm: 0, tapAdjust: false, strength: settings.strength }) : {};
  const steps = [];
  for (const id of mixOrder()) {
    if (id === 'ph') {
      steps.push({ ph: true }); // dropped below if nothing gets poured
      continue;
    }
    if (doses[id]?.[w] > 0) steps.push({ id, p: bottle(id), ml: amount(doses[id][w]), was: full[id]?.[w] > doses[id][w] ? amount(full[id][w]) : null });
  }
  const items = steps.filter((s) => !s.ph);
  if (!items.length) steps.length = 0;
  copyText = mixText({
    week: weekName(line.weeks[w]), intensity: settings.intensity, strength: settings.strength, volume: volumeText(), line: line.name,
    steps: steps.map((s) => (s.ph ? { ph: phRange(medium().phTarget) } : { name: s.p.name, ml: fmtMl(s.ml) })), ppm: ppm && P(v), target: ppm && R([lo, hi]),
  });
  if (!$('copyFallback').hidden) $('copyText').value = copyText;
  $('list').replaceChildren(...steps.map((s) => {
    if (s.ph) return el('p', { className: 'ph', textContent: `now pH to ${phRange(medium().phTarget)}` });
    const ticked = done.has(s.id);
    const item = el('div', { className: `item${ticked ? ' done' : ''}`, tabIndex: 0, style: `--c:${s.p.color}` },
      el('span', { className: 'box', textContent: ticked ? '✓' : '' }),
      el('span', { className: 'nm' }, s.p.name, s.was !== null ? el('small', { className: 'cut', textContent: 'hard water cut' }) : null,
        s.p.ppmPerMlGal === null && !line.noPpm ? el('small', { textContent: ' (PPM not counted)' }) : null),
      el('b', {}, s.was !== null ? el('s', {}, el('span', { className: 'sr-only', textContent: 'usually ' }), `${fmtMl(s.was)}`, el('span', { className: 'sr-only', textContent: ' mL, now ' })) : null, `${fmtMl(s.ml)} mL`));
    item.dataset.key = `tick:${s.id}`;
    item.setAttribute('role', 'checkbox');
    item.setAttribute('aria-checked', String(ticked));
    const toggle = () => {
      if (ticked) done.delete(s.id); else { done.add(s.id); justTicked = s.id; }
      update();
    };
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
    return item;
  }));
  if (justTicked) {
    const it = $('list').querySelector(`[data-key="tick:${justTicked}"]`);
    justTicked = null;
    if (it) sparkle(it);
  }
  // Switched on but with nothing to pour tonight: say so, so the list matches "my ingredients".
  const idle = line.mixOrder.filter((id) => id !== 'ph' && onSet().has(id) && !(doses[id]?.[w] > 0)).map((id) => {
    const scheduled = line.schedules[settings.intensity][id]?.[w] > 0;
    return `${line.products[id].name} (${scheduled ? 'your water covers it' : 'none this week'})`;
  });
  $('idle').textContent = idle.length ? `Also on, but not tonight: ${idle.join(', ')}.` : '';
  const n = items.filter((s) => done.has(s.id)).length;
  $('bar').style.width = items.length ? `${(100 * n) / items.length}%` : '0';
  $('count').textContent = !onSet().size && !items.length ? 'All your ingredients are off. Switch some on in "my ingredients".'
    : !items.length ? 'Nothing to add this week: plain pH-adjusted water.'
      : n === items.length ? 'all in!' : `${n} of ${items.length} in`;
  $('party').hidden = !(items.length && n === items.length);

  const needed = Object.entries(extras).filter(([id, x]) => settings.extras[id] && x.doseBasis === 'asNeeded');
  $('whenNeeded').replaceChildren(...needed.map(([, x]) => el('li', {},
    el('b', { textContent: `${x.name}: ${neededDose(x, (d) => fmtMl(amount(d)))}` }),
    ` when needed. ${x.note} `, link(x.source, 'source'))));
  // Extras that don't go together in one fill, such as a cleaner and live microbes: a gentle note, not a block.
  $('clashes').replaceChildren(...clashNotes(extras, settings.extras, doses, w).map((note) => el('li', {}, note)));
}

// ---------- N-P-K ----------

function renderNpk(doses) {
  // N-P-K needs every bottle's label analysis; a missing one is never guessed as 0.
  if (!Object.keys(doses).every((id) => bottle(id).analysis)) {
    const why = `N-P-K needs each bottle's label analysis, and ${line.name} doesn't have it yet.`;
    $('npkRatio').textContent = '–';
    $('npk').replaceChildren(el('p', { className: 'hint', textContent: why }));
    $('npkLegend').replaceChildren();
    $('npkChart').replaceChildren();
    return;
  }
  const now = npk(withExtras(), doses, settings.week);
  const nonZero = now.filter((x) => x > 0);
  const base = now[0] > 0 ? now[0] : Math.min(...nonZero);
  $('npkRatio').textContent = nonZero.length ? now.map((x) => round(x / base, 1)).join(' - ') : '0 - 0 - 0';
  const top = Math.max(1, ...now);
  $('npk').replaceChildren(...NPK.flatMap(([label, colour], j) => [
    el('span', {}, el('i', { className: 'dot', style: `background:${colour}` }), label),
    el('span', { className: 'bar', style: `width:${(now[j] / top) * 100}%;background:${colour}` }),
    el('span', { textContent: `${Math.round(now[j])} ppm` }),
  ]));
  $('npkLegend').replaceChildren(...NPK.map(([label, colour]) => el('span', {}, el('i', { className: 'dot', style: `background:${colour}` }), label)));

  const root = $('npkChart');
  root.replaceChildren();
  const series = line.weeks.map((_, i) => npk(withExtras(), doses, i));
  const H = 100, W = 314, step = W / (line.weeks.length - 1);
  const max = Math.max(1, ...series.flat()) * 1.1;
  const x = (i) => i * step, y = (v) => H - (v / max) * H;
  for (const f of [0.5, 1]) svg('line', { x1: 0, x2: W, y1: y(max * f / 1.1), y2: y(max * f / 1.1), stroke: 'currentColor', 'stroke-opacity': 0.12 }, root);
  svg('line', { x1: x(settings.week), x2: x(settings.week), y1: 0, y2: H, stroke: '#a391f7', 'stroke-width': 2 }, root);
  NPK.forEach(([, colour], j) => {
    svg('polyline', { points: series.map((s, i) => `${x(i)},${y(s[j])}`).join(' '), fill: 'none', stroke: colour, 'stroke-width': 2, 'stroke-linejoin': 'round' }, root);
    svg('circle', { cx: x(settings.week), cy: y(series[settings.week][j]), r: 4.5, fill: colour, stroke: '#fff', 'stroke-width': 2 }, root);
  });
  line.weeks.forEach((wk, i) => {
    if (i % 2 === 0 || i === settings.week) {
      svg('text', { x: x(i), y: H + 13, 'text-anchor': 'middle', 'font-weight': i === settings.week ? 800 : 400, 'font-size': 9 }, root).textContent = wk.label;
    }
    // Pointer-only shortcut: the week chart above is the keyboard way to pick a week.
    const g = svg('g', { 'aria-hidden': 'true' }, root);
    svg('title', {}, g).textContent = `${weekName(wk)}\n${NPK.map(([l], j) => `${l} ≈ ${Math.round(series[i][j])} ppm`).join('\n')}`;
    svg('rect', { class: 'hit', x: x(i) - step / 2, y: 0, width: step, height: H + 16 }, g);
    g.addEventListener('click', () => pickWeek(i, false));
  });
}

// ---------- water ----------

// The starting water as typed on the visitor's meter; on the 500 scale it is shown exactly as stored.
const waterValue = () => (settings.ppmScale === '500' ? settings.startPpm : ppmNumber(settings.startPpm, settings.ppmScale));

function renderWater() {
  const ppmIn = $('startPpm');
  if (document.activeElement !== ppmIn) ppmIn.value = waterValue();
  ppmIn.step = settings.ppmScale === 'ec' ? '0.01' : '1';
  ppmIn.inputMode = settings.ppmScale === 'ec' ? 'decimal' : 'numeric';
  $('startLbl').textContent = settings.ppmScale === 'ec' ? 'start EC' : 'start PPM';
  chips('scales', [['500', '500'], ['700', '700'], ['EC', 'ec']], (v) => v === settings.ppmScale, (v) => { settings.ppmScale = v; });
  chips('waterPicks', WATER.map(([v, label]) => [label, v]), 
    // Compared as the meter shows them, so typing the chip's number on a 700 or EC meter lights the chip.
    (v) => ppmNumber(v, settings.ppmScale) === ppmNumber(settings.startPpm, settings.ppmScale), (v) => { settings.startPpm = v; });
  const ppm = settings.startPpm;
  $('waterHas').textContent = `Water at ${P(ppm)} has roughly ${round(ppm * TAP_CA_SHARE, 0)} ppm calcium and ${round(ppm * TAP_MG_SHARE, 0)} ppm magnesium already. These are rough shares of its PPM; a water report gives the real numbers.`;
  // A warning only: the visitor's switches stay as they are.
  const calmag = calmagIds();
  const warn = softWaterNeedsCalmag(ppm, calmag.map((id) => settings.on[line.id][id]));
  $('calmagWarn').hidden = !warn;
  $('calmagWarn').replaceChildren(...(warn ? [`Soft or RO water has little calcium or magnesium, and ${calmag.map((id) => line.products[id].name).join(' / ')} is switched off. Switch it on in "my ingredients" unless you add cal-mag another way. `, ...CALMAG_SOURCES.flatMap((s, i) => [i ? ' · ' : '', link(s)])] : []));
  $('tapAdjust').checked = settings.tapAdjust;
  const cuts = calmagIds().map((id) => `${line.products[id].name} cut by ${round(tapReduction(settings.startPpm, line.products[id].calmag), 2)} mL per gallon.`);
  $('tapNote').textContent = settings.tapAdjust ? `✓ On: ${cuts.join(' ')} Tonight's mix shows the cut.`
    : `Rough guides: RO ≈ ${P(12)}, soft tap ≈ ${P(100)}, hard tap ≈ ${P(300)}. Use your meter's reading if you have one.`;
}

// ---------- top-up ----------

let topupScale; // the scale the top-up reading was typed in
let topupUnit; // the unit the top-up volumes were typed in

function renderTopUp() {
  const w = settings.week, scale = settings.ppmScale;
  // Top-ups aim for mid-target, so a line with no PPM has none.
  $('topupCard').hidden = !!line.noPpm;
  if (line.noPpm) return;
  $('tuUnitLeft').textContent = $('tuUnitAdd').textContent = settings.unit;
  $('tuPpmLbl').textContent = scale === 'ec' ? 'its EC now' : 'its PPM now';
  $('tuPpm').step = scale === 'ec' ? '0.01' : '1';
  $('tuPpm').inputMode = scale === 'ec' ? 'decimal' : 'numeric';
  const num = (id) => ($(id).value.trim() === '' ? NaN : parseFloat($(id).value));
  // A reading already typed follows the meter scale when it changes, instead of being read in the new scale.
  if (topupScale && topupScale !== scale && Number.isFinite(num('tuPpm'))) $('tuPpm').value = ppmNumber(fromScale(num('tuPpm'), topupScale), scale);
  topupScale = scale;
  // Typed volumes follow a gal/L switch too.
  if (topupUnit && topupUnit !== settings.unit) {
    for (const id of ['tuLeft', 'tuAdd']) {
      if (Number.isFinite(num(id))) $(id).value = round(settings.unit === 'L' ? toLitres(num(id)) : toGallons(num(id)), 2);
    }
  }
  topupUnit = settings.unit;
  const { line: lineDoses, extra } = topupDoses;
  const t = topUpSteps({
    left: num('tuLeft'), add: num('tuAdd'), unit: settings.unit, nowPpm: fromScale(num('tuPpm'), scale),
    // New water gets the extras too, so it starts at the water's PPM plus theirs.
    waterPpm: settings.startPpm + extraPpm()[w], target: targets()[w], order: mixOrder(),
    perGal: Object.fromEntries(Object.entries(lineDoses).map(([id, d]) => [id, d[w]])),
    factors: Object.fromEntries(Object.keys(lineDoses).map((id) => [id, line.products[id].ppmPerMlGal])),
    extraPerGal: Object.fromEntries(Object.entries(extra).map(([id, d]) => [id, d[w]])),
  });
  if (!t) {
    $('tuOut').replaceChildren(el('p', { className: 'hint', textContent: 'Fill in all three to get the top-up.' }));
    return;
  }
  const lineBottles = t.steps.some((s) => s.id in lineDoses);
  const note = t.enough ? 'No nutrient bottles needed: with the new water it already lands at or above the middle of the target.'
    : lineBottles ? null : "Nothing in this week's mix raises the PPM, so the reservoir stays where the new water leaves it.";
  $('tuOut').replaceChildren(
    ...(note ? [el('p', { textContent: note })] : []),
    ...t.steps.map((s) => (s.ph ? el('p', { className: 'ph', textContent: `then pH the whole reservoir to ${phRange(medium().phTarget)}` })
      : el('p', {}, `${bottle(s.id).name} `, el('b', { textContent: `${fmtMl(s.ml)} mL` })))),
    el('p', { className: 'lands', textContent: `lands at ≈ ${P(t.lands)} · target ${R(targets()[w])}` }),
  );
}

// ---------- ingredients ----------

function renderIngredients() {
  $('ingredients').replaceChildren(...line.mixOrder.filter((id) => id !== 'ph').map((id) => {
    const p = line.products[id];
    const box = el('input', { type: 'checkbox', checked: settings.on[line.id][id] });
    box.dataset.key = `on:${id}`;
    box.addEventListener('change', () => { settings.on[line.id][id] = box.checked; done.delete(id); update(); });
    return el('label', { className: 'toggle' }, el('i', { className: 'dot', style: `background:${p.color}` }), el('span', { textContent: p.name }), box);
  }));
  $('extras').replaceChildren(...Object.entries(extras).map(([id, x]) => {
    const box = el('input', { type: 'checkbox', checked: settings.extras[id] });
    box.dataset.key = `extra:${id}`;
    box.addEventListener('change', () => { settings.extras[id] = box.checked; done.delete(id); update(); });
    const how = x.doseBasis === 'asNeeded' ? 'when needed' : 'every fill';
    return el('label', { className: 'toggle' }, el('i', { className: 'dot', style: `background:${x.color}` }),
      el('span', {}, x.name, el('small', { textContent: ` · ${how}` })), box);
  }));
}

// ---------- full chart ----------

function ppmClass(v, [lo, hi]) {
  return v < lo ? 'low' : v > hi ? 'high' : 'ok';
}

function renderFullChart(doses, ppm) {
  const unit = settings.ppmScale === 'ec' ? 'EC' : 'PPM';
  const head = el('tr', {}, el('th', { scope: 'col', className: 'rowhead', textContent: 'Nutrient' }),
    ...line.weeks.map((w, i) => el('th', { scope: 'col', className: `${w.stage}${i === settings.week ? ' now' : ''}` },
      w.label, el('small', { textContent: w.name }))));
  const tg = ppm && targets();
  const target = tg && el('tr', { className: 'target' }, el('th', { scope: 'row', className: 'rowhead', textContent: `${unit} target` }),
    ...tg.map((t) => el('td', { textContent: R(t) })));
  const est = tg && el('tr', { className: 'estimate' }, el('th', { scope: 'row', className: 'rowhead', textContent: `${unit} estimate` }),
    ...ppm.map((v, i) => el('td', { className: ppmClass(v, tg[i]), textContent: ppmNumber(v, settings.ppmScale) })));
  const rows = mixOrder().filter((id) => doses[id]).map((id) => {
    const p = bottle(id);
    return el('tr', { style: `--c:${p.color}` }, el('th', { scope: 'row', className: 'rowhead' }, el('i', { className: 'dot' }), p.name),
      ...doses[id].map((d) => el('td', { textContent: d ? fmtMl(amount(d)) : '–' })));
  });
  $('fullChart').replaceChildren(
    el('caption', { textContent: `mL for ${volumeText()} of water · ${settings.intensity} feed at ${settings.strength}%` }),
    el('thead', {}, head, ...(tg ? [target, est] : [])),
    el('tbody', {}, ...(rows.length ? rows : [el('tr', {}, el('td', { colSpan: line.weeks.length + 1, textContent: 'All your ingredients are switched off.' }))])),
  );
}

// ---------- controls (built once) ----------

function buildControls() {
  // A closed <details> stays hidden when printed, so open the full chart first.
  addEventListener('beforeprint', () => { document.querySelector('details.full').open = true; });

  $('cooler').addEventListener('click', () => { settings.strength = Math.max(50, settings.strength - 10); update(); });
  $('hotter').addEventListener('click', () => { settings.strength = Math.min(150, settings.strength + 10); update(); });

  const usingBucket = () => settings.volume === settings.bucket && settings.unit === settings.bucketUnit;
  $('bucket').addEventListener('input', () => {
    const n = cleanVolume($('bucket').value, NaN);
    if (Number.isNaN(n)) return; // keep the last good size while typing
    const follow = usingBucket();
    settings.bucket = n;
    if (follow) settings.volume = n;
    update();
  });
  $('bucket').addEventListener('change', () => { $('bucket').value = settings.bucket; });
  $('bucketUnit').addEventListener('change', () => {
    const follow = usingBucket();
    settings.bucketUnit = $('bucketUnit').value === 'L' ? 'L' : 'gal';
    if (follow) settings.unit = settings.bucketUnit;
    update();
  });

  const ppmIn = $('startPpm');
  ppmIn.addEventListener('input', () => {
    const n = parseFloat(ppmIn.value);
    settings.startPpm = Number.isFinite(n) && n >= 0 ? fromScale(n, settings.ppmScale) : 12;
    update();
  });
  ppmIn.addEventListener('change', () => { ppmIn.value = waterValue(); });

  for (const id of ['tuLeft', 'tuPpm', 'tuAdd']) $(id).addEventListener('input', renderTopUp);

  $('lineSel').addEventListener('change', () => {
    loadLine($('lineSel').value).catch(fail);
  });
  $('tapAdjust').addEventListener('change', () => { settings.tapAdjust = $('tapAdjust').checked; update(); });

  $('reset').addEventListener('click', () => { done.clear(); update(); });
  let copiedTimer;
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      $('copyFallback').hidden = true;
      $('copy').textContent = 'copied!';
      $('copyStatus').textContent = "Tonight's mix copied.";
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => { $('copy').textContent = 'copy mix'; $('copyStatus').textContent = ''; }, 2000);
    } catch {
      // No clipboard (blocked, or not a secure page): show the text to copy by hand.
      clearTimeout(copiedTimer);
      $('copy').textContent = 'copy mix';
      $('copyStatus').textContent = '';
      $('copyText').value = copyText;
      $('copyFallback').hidden = false;
      $('copyText').focus();
      $('copyText').select();
    }
  });

}

// ---------- how you grow: medium and plant type ----------

const STYLES = [['autoflower', 'auto'], ['photoperiod', 'photo']];
const WATERINGS = [['drain to waste', 'drainToWaste'], ['recirculating', 'recirculating']];

function renderGrow() {
  chips('media', line.media.map((id) => [media[id].name, id]), (id) => id === settings.medium, (id) => { settings.medium = id; });
  chips('styles', STYLES, (v) => v === settings.style, (v) => { settings.style = v; });
  const m = medium();
  $('wateringRow').hidden = Boolean(m.watering);
  chips('waterings', WATERINGS, (v) => v === settings.watering, (v) => { settings.watering = v; });
  $('lineName').textContent = `${line.name} · for ${m.name}`;
  const s = line.source;
  $('lineSource').replaceChildren(line.status === 'manufacturer'
    ? el('span', {}, "Manufacturer's chart, not tested here: ", link({ href: s.url, label: `${s.title}, ${s.version}` }))
    : el('span', { textContent: 'The schedule Lavender feeds with.' }));
  $('adjust').replaceChildren(
    el('li', {}, `pH ${phRange(m.phTarget)} for ${m.name} (${m.confidence} confidence): `, ...m.sources.flatMap((s, i) => [i ? ' · ' : '', link(s)])),
    el('li', { textContent: wateringNow().summary }),
    el('li', { textContent: line.weekPlan[settings.style] }),
    el('li', { textContent: 'Doses stay the same for every medium.' }),
  );
}

// ---------- grow notes ----------

const link = (l, text = l.label) => el('a', { href: l.href, textContent: text, rel: 'noopener' });

function renderNotes() {
  const m = medium();
  $('notes').replaceChildren(
    el('li', { textContent: `Target pH ${phRange(m.phTarget)} for ${m.name}. Adjust with pH Up / Down.` }),
    ...m.notes.map((n) => el('li', {}, `${n.text} `, link(n, 'source'))),
    ...wateringNow().notes.map((n) => el('li', {}, `${n.text} `, link(n, 'source'))),
    ...line.notes.map((n) => el('li', { textContent: n })),
    ...Object.entries(extras).filter(([id, x]) => settings.extras[id] && x.doseBasis === 'perFill').map(([, x]) => el('li', {}, `${x.note} `, link(x.source, 'source'))),
    ...(line.links || []).map((l) => el('li', {}, link(l))),
  );
}

// ---------- start ----------

/** Loads a nutrient line and shows it with the visitor's settings for that line. */
let loading = 0; // so a slow earlier load can't replace a later choice
async function loadLine(id) {
  const ticket = ++loading;
  const next = await loadJson(`data/lines/${encodeURIComponent(id)}.json`);
  if (ticket !== loading) return;
  if (!next?.weeks?.length || !next.products || !next.schedules || !Array.isArray(next.mixOrder) || !next.media?.length || !next.weekPlan?.auto || !next.weekPlan?.photo) {
    throw new Error(`data/lines/${id}.json is missing weeks, products, schedules, mixOrder, media or weekPlan`);
  }
  if (next.ppmScale !== 500) throw new Error(`data/lines/${id}.json must give its PPM on the 500 scale ("ppmScale": 500)`);
  const unknown = next.media.find((m) => !media?.[m]?.phTarget);
  if (unknown) throw new Error(`data/media.json has no medium "${unknown}"`);
  line = next;
  settings = loadSettings(line, store, extras);
  done.clear();
  $('lineSel').value = line.id;
  const names = calmagIds().map((p) => line.products[p].name);
  $('tapAdjustLabel').textContent = `Hard tap water: cut ${names.join(' / ') || 'cal-mag'} by what the water already has`;
  $('tapAdjust').disabled = names.length === 0;
  update();
}

function fail(err) {
  console.error(err);
  showError(`The feeding data couldn't load, so there's no chart to show. Check your connection and reload. (${err.message})`);
}

async function start() {
  try {
    let lines;
    [lines, media, extras, watering] = await Promise.all([loadJson('data/lines.json'), loadJson('data/media.json'), loadJson('data/extras.json'), loadJson('data/watering.json')]);
    if (!Array.isArray(lines) || !lines[0]?.id) throw new Error('data/lines.json lists no nutrient lines');
    $('lineSel').replaceChildren(...lines.map((l) => el('option', { value: l.id, textContent: l.name })));
    const saved = savedLineId(store);
    buildControls();
    await loadLine(lines.some((l) => l.id === saved) ? saved : lines[0].id);
  } catch (err) {
    fail(err);
  }
}

start();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Offline mode unavailable:', err));
}
