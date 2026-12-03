// The calculator page: loads a nutrient line, builds everything from it, remembers the visitor's setup.
import { toLitres, toGallons, volumeFromInput, scaledDose, tapReduction, weekDoses, estimatedPpm } from './calc.js';
import { loadSettings, saveSettings } from './settings.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter((k) => k !== null && k !== undefined));
  return node;
};
const round = (n, dp = 1) => (Math.round(n * 10 ** dp) / 10 ** dp).toString();
const fmtMl = (ml) => (ml >= 100 ? round(ml, 0) : ml >= 10 ? round(ml, 1) : round(ml, 2));

let line;
let settings;
const charts = {};
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
const store = storage ?? { getItem: () => null, setItem: () => {} };

function weekIcon(week, i) {
  if (/flush/i.test(week.name)) return '💧';
  if (/ripen/i.test(week.name)) return '💜';
  if (week.stage === 'bloom') return '🌸';
  return i === 0 ? '🌱' : '🌿';
}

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
const volumeIn = (unit) => (unit === settings.unit ? settings.volume : unit === 'L' ? toLitres(settings.volume) : toGallons(settings.volume));
const amount = (mlPerGal) => scaledDose(mlPerGal, settings.volume, settings.unit);
const volumeText = () => `${round(settings.volume, 2)} ${settings.unit === 'gal' ? 'gal' : 'L'}`;
const calmagIds = () => Object.entries(line.products).filter(([, p]) => p.calmag).map(([id]) => id);

function current() {
  const doses = weekDoses(line, settings.intensity, onSet(), { startPpm: settings.startPpm, tapAdjust: settings.tapAdjust });
  return { doses, ppm: estimatedPpm(line, doses, settings.startPpm) };
}

function update() {
  saveSettings(settings, store);
  const { doses, ppm } = current();
  renderPath(ppm);
  renderMix(doses, ppm);
  renderFullChart(doses, ppm);
  renderWater();
  renderCharts(doses, ppm);
}

// ---------- setup controls (built once) ----------

function buildSetup() {
  $('lineName').textContent = `${line.name} · for ${line.medium}`;

  // A closed <details> stays hidden when printed, so open the full chart first.
  addEventListener('beforeprint', () => { document.querySelector('details.full').open = true; });
  document.querySelectorAll('input[name=intensity]').forEach((input) => {
    input.checked = input.value === settings.intensity;
    input.disabled = !line.schedules[input.value];
    input.addEventListener('change', () => { settings.intensity = input.value; update(); });
  });

  const volL = $('volL');
  const volGal = $('volGal');
  const showVolumes = () => {
    volL.value = round(volumeIn('L'), 2);
    volGal.value = round(volumeIn('gal'), 3);
  };
  const onVolume = (unit, input) => {
    Object.assign(settings, volumeFromInput(input.value, unit));
    // Mirror into the other field only; leave the one being typed in alone.
    (unit === 'L' ? volGal : volL).value = unit === 'L' ? round(volumeIn('gal'), 3) : round(volumeIn('L'), 2);
    update();
  };
  volL.addEventListener('input', () => onVolume('L', volL));
  volGal.addEventListener('input', () => onVolume('gal', volGal));
  [volL, volGal].forEach((i) => i.addEventListener('change', showVolumes));
  showVolumes();

  const ppmIn = $('startPpm');
  ppmIn.value = settings.startPpm;
  ppmIn.addEventListener('input', () => {
    const n = parseFloat(ppmIn.value);
    settings.startPpm = Number.isFinite(n) && n >= 0 ? n : 12;
    update();
  });
  ppmIn.addEventListener('change', () => { ppmIn.value = settings.startPpm; });

  const switches = $('productSwitches');
  for (const id of line.mixOrder) {
    if (id === 'ph') continue;
    const p = line.products[id];
    const box = el('input', { type: 'checkbox', checked: settings.on[line.id][id] });
    box.addEventListener('change', () => { settings.on[line.id][id] = box.checked; update(); });
    switches.append(el('label', { className: 'switch', style: `--c:${p.color}` }, box, el('span', { className: 'dot' }), el('span', { textContent: p.name })));
  }

  const names = calmagIds().map((id) => line.products[id].name);
  $('tapAdjustLabel').textContent = `Adjust ${names.join(' / ') || 'cal-mag'} for my water`;
  const tap = $('tapAdjust');
  tap.disabled = names.length === 0;
  tap.checked = settings.tapAdjust;
  tap.addEventListener('change', () => { settings.tapAdjust = tap.checked; update(); });

  $('notes').replaceChildren(
    ...line.notes.map((n) => el('li', { textContent: n })),
    ...(line.links || []).map((l) => el('li', {}, el('a', { href: l.href, textContent: l.label, rel: 'noopener' }))),
  );
}

// ---------- week path ----------

function renderPath(ppm) {
  const path = $('weekPath');
  path.replaceChildren(...line.weeks.map((w, i) => {
    const btn = el('button', {
      type: 'button',
      className: `node ${w.stage}${i === settings.week ? ' now' : ''}${i < settings.week ? ' done' : ''}`,
      title: `${w.label} · ${w.name} · ~${Math.round(ppm[i])} ppm`,
    }, el('span', { className: 'icon', textContent: weekIcon(w, i), ariaHidden: 'true' }), el('span', { className: 'wk', textContent: w.label }));
    btn.setAttribute('aria-pressed', String(i === settings.week));
    btn.setAttribute('aria-label', `${w.stage === 'grow' ? 'Grow' : 'Bloom'} week ${w.label.slice(1)}, ${w.name}`);
    btn.addEventListener('click', () => { settings.week = i; update(); path.querySelectorAll('button')[i].focus(); });
    return el('li', {}, btn);
  }));
  path.children[settings.week]?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

// ---------- this week's mix ----------

function ppmStatus(est, [lo, hi]) {
  if (est < lo) return ['low', `below the ${lo}–${hi} target`];
  if (est > hi) return ['high', `above the ${lo}–${hi} target`];
  return ['ok', `in the ${lo}–${hi} target ✓`];
}

function renderMix(doses, ppm) {
  const w = settings.week;
  const week = line.weeks[w];
  const steps = [];
  let n = 0;
  for (const id of line.mixOrder) {
    if (id === 'ph') {
      if (steps.length) steps.push(el('li', { className: 'ph' }, `💧 then measure and adjust pH (${line.phTarget[0]}–${line.phTarget[1]})`));
      continue;
    }
    const d = doses[id]?.[w];
    if (!d) continue;
    const p = line.products[id];
    const adjusted = settings.tapAdjust && p.calmag ? el('small', { textContent: ' (adjusted for your water)' }) : null;
    steps.push(el('li', { className: 'chip', style: `--c:${p.color}` },
      el('span', { className: 'n', textContent: ++n }),
      el('span', { className: 'name' }, p.name, adjusted),
      el('b', { textContent: `${fmtMl(amount(d))} mL` })));
  }
  const [cls, text] = ppmStatus(ppm[w], week.ppm);
  const intensity = settings.intensity[0].toUpperCase() + settings.intensity.slice(1);
  $('mix').replaceChildren(
    el('h3', {}, `${week.stage === 'grow' ? 'Grow' : 'Bloom'} week ${week.label.slice(1)} · ${week.name}`),
    el('p', { className: 'meta', textContent: `${intensity} feed · for ${volumeText()} of water` }),
    n ? el('ol', { className: 'steps' }, ...steps)
      : el('p', { className: 'empty', textContent: onSet().size ? 'Nothing to add this week: plain pH-adjusted water.' : 'All your nutrients are switched off. Switch some on in "My nutrients".' }),
    el('p', { className: `ppm ${cls}` }, el('span', { textContent: `≈ ${Math.round(ppm[w])} ppm` }), ` ${text}`),
  );
}

// ---------- full chart ----------

function renderFullChart(doses, ppm) {
  const head = el('tr', {}, el('th', { scope: 'col', className: 'rowhead', textContent: 'Nutrient' }),
    ...line.weeks.map((w, i) => el('th', { scope: 'col', className: `${w.stage}${i === settings.week ? ' now' : ''}` },
      w.label, el('small', { textContent: w.name }))));
  const target = el('tr', { className: 'target' }, el('th', { scope: 'row', className: 'rowhead', textContent: 'PPM target' }),
    ...line.weeks.map((w) => el('td', { textContent: `${w.ppm[0]}–${w.ppm[1]}` })));
  const est = el('tr', { className: 'estimate' }, el('th', { scope: 'row', className: 'rowhead', textContent: 'PPM estimate' }),
    ...ppm.map((v, i) => el('td', { className: ppmStatus(v, line.weeks[i].ppm)[0], textContent: Math.round(v) })));
  const rows = line.mixOrder.filter((id) => doses[id]).map((id) => {
    const p = line.products[id];
    return el('tr', { style: `--c:${p.color}` }, el('th', { scope: 'row', className: 'rowhead' }, el('span', { className: 'dot' }), p.name),
      ...doses[id].map((d) => el('td', { textContent: d ? fmtMl(amount(d)) : '–' })));
  });
  $('fullChart').replaceChildren(
    el('caption', { textContent: `mL for ${volumeText()} of water · ${settings.intensity} feed` }),
    el('thead', {}, head, target, est),
    el('tbody', {}, ...(rows.length ? rows : [el('tr', {}, el('td', { colSpan: line.weeks.length + 1, textContent: 'All your nutrients are switched off.' }))])),
  );
}

// ---------- water card ----------

function renderWater() {
  const ppm = settings.startPpm;
  $('wfPpm').textContent = round(ppm, 1);
  $('wfCa').textContent = `${round(ppm * 0.52, 1)} ppm`;
  $('wfMg').textContent = `${round(ppm * 0.17, 1)} ppm`;
  const ids = calmagIds();
  $('wfCut').textContent = ids.length
    ? ids.map((id) => `${round(tapReduction(ppm, line.products[id].calmag), 2)} mL/gal of ${line.products[id].name}`).join(', ')
    : 'no cal-mag product in this line';
}

// ---------- charts ----------

function renderCharts(doses, ppm) {
  if (!window.Chart) return; // still loading; the load listener draws them
  const labels = line.weeks.map((w) => w.label);
  const base = {
    responsive: true, maintainAspectRatio: false, animation: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true } } },
    scales: { y: { beginAtZero: true } },
  };
  const draw = (key, canvasId, datasets, yTitle) => {
    if (charts[key]) {
      charts[key].data.datasets = datasets;
      charts[key].options.scales.y.title.text = yTitle;
      charts[key].update();
      return;
    }
    charts[key] = new window.Chart($(canvasId), {
      type: 'line', data: { labels, datasets },
      options: { ...base, scales: { y: { beginAtZero: true, title: { display: true, text: yTitle } } } },
    });
  };
  draw('ppm', 'ppmChart', [
    { label: 'Target low', data: line.weeks.map((w) => w.ppm[0]), borderColor: '#b9b0d8', borderDash: [6, 4], pointRadius: 0, fill: false },
    { label: 'Target high', data: line.weeks.map((w) => w.ppm[1]), borderColor: '#b9b0d8', borderDash: [6, 4], pointRadius: 0, fill: '-1', backgroundColor: '#dcd0ff55' },
    { label: 'Your estimate', data: ppm.map((v) => Math.round(v)), borderColor: '#e0569b', backgroundColor: '#e0569b', tension: 0.3, pointRadius: 3 },
  ], 'PPM (500 scale)');
  draw('dose', 'doseChart', line.mixOrder.filter((id) => doses[id]).map((id) => ({
    label: line.products[id].name,
    data: doses[id].map((d) => Number(fmtMl(amount(d)))),
    borderColor: line.products[id].color, backgroundColor: line.products[id].color, tension: 0.3, pointRadius: 2,
  })), `mL for ${volumeText()}`);
}

// ---------- start ----------

async function start() {
  try {
    const lines = await loadJson('data/lines.json');
    if (!Array.isArray(lines) || !lines[0]?.id) throw new Error('data/lines.json lists no nutrient lines');
    line = await loadJson(`data/lines/${encodeURIComponent(lines[0].id)}.json`);
    if (!line?.weeks?.length || !line.products || !line.schedules || !Array.isArray(line.mixOrder)) {
      throw new Error(`data/lines/${lines[0].id}.json is missing weeks, products, schedules or mixOrder`);
    }
    settings = loadSettings(line, store);
    buildSetup();
    update();
  } catch (err) {
    console.error(err);
    showError(`The feeding data couldn't load, so there's no chart to show. Check your connection and reload. (${err.message})`);
    return;
  }
  if (!window.Chart) window.addEventListener('load', () => update(), { once: true });
}

start();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Offline mode unavailable:', err));
}
