// Feeding maths. No DOM: tests import this file directly.
// Doses in line files are mL per US gallon, one per week of the line.

export const GAL_TO_L = 3.78541;

// Rough share of calcium and magnesium in tap water's PPM (500 scale), carried over from the original site.
export const TAP_CA_SHARE = 0.52;
export const TAP_MG_SHARE = 0.17;

export const toLitres = (gal) => gal * GAL_TO_L;
export const toGallons = (l) => l / GAL_TO_L;

/** A positive, finite volume, or the fallback for anything else (empty, 0, negative, text). */
export function cleanVolume(value, fallback = 1) {
  const n = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Volume as typed in the L or gal field. Anything that isn't a positive number means the default 1 L, whichever
 * field it was typed in, so a cleared gallon field never shows doses for a whole gallon.
 */
export function volumeFromInput(value, unit) {
  const volume = cleanVolume(value, NaN);
  return Number.isNaN(volume) ? { volume: 1, unit: 'L' } : { volume, unit: unit === 'gal' ? 'gal' : 'L' };
}

/** mL to add for `volume` of water in `unit` ('L' or 'gal'), from a dose in mL/gal. */
export function scaledDose(mlPerGal, volume, unit) {
  return unit === 'gal' ? mlPerGal * volume : (mlPerGal / GAL_TO_L) * volume;
}

/** How many mL/gal of a cal-mag product the starting water already covers. */
export function tapReduction(startPpm, calmag) {
  const ca = (startPpm * TAP_CA_SHARE) / calmag.caPpmPerMlGal;
  const mg = (startPpm * TAP_MG_SHARE) / calmag.mgPpmPerMlGal;
  return Math.max(0, Math.min(ca, mg));
}

// CANNA calls water below EC 0.4 (200 on the 500 scale) soft, and buffers soft water with cal-mag.
export const SOFT_WATER = 200;

/** True when soft water meets a line whose cal-mag switches (`calmagOn`, one boolean each) are all off. */
export const softWaterNeedsCalmag = (startPpm, calmagOn) =>
  startPpm < SOFT_WATER && calmagOn.length > 0 && calmagOn.every((on) => !on);

/**
 * Doses in mL/gal per week for the products that are on, keyed by product id.
 * With tapAdjust, cal-mag products are lowered by the tap reduction, never below 0.
 * strength is a percentage of the schedule (100 = as written), for feeding a little hotter or cooler.
 */
export function weekDoses(line, intensity, on, { startPpm, tapAdjust, strength = 100 }) {
  const schedule = line.schedules[intensity];
  if (!schedule) throw new Error(`No "${intensity}" schedule in ${line.id}`);
  if (typeof strength !== 'number' || !(strength > 0) || !Number.isFinite(strength)) throw new Error(`Bad strength: ${strength}`);
  const scale = strength / 100;
  const doses = {};
  for (const id of Object.keys(line.products)) {
    if (!on.has(id)) continue;
    const scheduled = schedule[id];
    if (!Array.isArray(scheduled) || scheduled.length !== line.weeks.length) {
      throw new Error(`${line.id}: "${id}" needs ${line.weeks.length} doses in the "${intensity}" schedule`);
    }
    const calmag = line.products[id].calmag;
    const cut = tapAdjust && calmag ? tapReduction(startPpm, calmag) : 0;
    doses[id] = scheduled.map((d) => Math.max(0, d - cut) * scale);
  }
  return doses;
}

/**
 * Doses in mL/gal per week for extras that are on and dosed with every fill: in the weeks whose stage it lists,
 * the extra's dose, or with `byWeek` its dose for that week's label (0 for a label it doesn't list); 0 in other
 * stages. As-needed extras aren't part of a week's mix.
 */
export function extraDoses(line, extras, on) {
  const doses = {};
  for (const [id, x] of Object.entries(extras)) {
    if (!on[id] || x.doseBasis !== 'perFill') continue;
    doses[id] = line.weeks.map((w) => (!x.stages.includes(w.stage) ? 0 : x.byWeek ? (x.byWeek[w.label] ?? 0) : x.dose));
  }
  return doses;
}

/**
 * Notes for extras that don't go together in this week's fill: an every-fill extra that's on and dosed this week, and
 * lists a clash with the kind of another such extra. Each note once.
 */
export function clashNotes(extras, on, doses, week) {
  const inFill = Object.keys(extras).filter((id) => on[id] && extras[id].doseBasis === 'perFill' && doses[id]?.[week] > 0);
  return [...new Set(inFill.flatMap((id) => (extras[id].clashes ?? [])
    .filter((c) => inFill.some((o) => o !== id && extras[o].kind === c.kind)).map((c) => c.note)))];
}

/** An as-needed extra's dose as the "when needed" list shows it; a null dose is the bottle's own, never 0. */
export const neededDose = (x, fmtMlFor) => (x.dose === null ? "your bottle's dose" : `${fmtMlFor(x.dose)} mL`);

/**
 * The line's mixing order with the extras that are on slotted in: water treatment first, then the line's bottles,
 * extras that go in before pH, pH, and extras that go in after pH.
 */
export function mixOrderWith(line, extras, on) {
  const slot = (s) => Object.keys(extras).filter((id) => on[id] && extras[id].mixSlot === s);
  const order = [...slot('water'), ...line.mixOrder];
  order.splice(order.indexOf('ph'), 0, ...slot('beforePh'));
  return [...order, ...slot('afterPh')];
}

/**
 * Estimated PPM (500 scale) per week: starting water plus each dosed product's contribution. A product with no
 * known PPM factor (null) adds nothing; the page says it isn't counted.
 */
export function estimatedPpm(line, doses, startPpm) {
  return line.weeks.map((_, w) =>
    Object.entries(doses).reduce((sum, [id, d]) => sum + d[w] * (line.products[id].ppmPerMlGal ?? 0), startPpm));
}

/**
 * Each week's PPM target [lo, hi] for a feed. With `targetsFromSchedule` (a percent), it's the schedule's own
 * estimate at 100% with the line's default bottles and no starting water, ± that percent, to the nearest 10 ppm;
 * a week whose schedule adds nothing keeps its written target. Otherwise the written targets.
 */
export function weekTargets(line, intensity) {
  const band = line.targetsFromSchedule;
  if (band === undefined) return line.weeks.map((w) => w.ppm);
  const on = new Set(Object.keys(line.products).filter((id) => line.products[id].on));
  const est = estimatedPpm(line, weekDoses(line, intensity, on, { startPpm: 0, tapAdjust: false }), 0);
  const r10 = (v) => Math.round(v / 10) * 10;
  return line.weeks.map((w, i) => (est[i] > 0 ? [r10(est[i] * (1 - band / 100)), r10(est[i] * (1 + band / 100))] : w.ppm));
}

/**
 * weekTargets plus the PPM the switched-on every-fill extras add (to the nearest 10), so adding one on purpose
 * doesn't read as off target.
 */
export function targetsWithExtras(line, intensity, extras, on) {
  const add = estimatedPpm({ ...line, products: { ...line.products, ...extras } }, extraDoses(line, extras, on), 0);
  return weekTargets(line, intensity).map(([lo, hi], i) => [lo + Math.round(add[i] / 10) * 10, hi + Math.round(add[i] / 10) * 10]);
}

/**
 * N, P2O5 and K2O in mg/L (ppm) for one week, as labels list them: mL/gal x g/mL x label % x 10 (mg per g per %)
 * / 3.78541 L per gal. Assumes label percentages are by weight, the usual way.
 */
export function npk(line, doses, week) {
  return ['N', 'P2O5', 'K2O'].map((key) => Object.entries(doses).reduce((sum, [id, d]) => {
    const p = line.products[id];
    return sum + (d[week] * p.densityGPerMl * (p.analysis[key] ?? 0) * 10) / GAL_TO_L;
  }, 0));
}

// Meter scales. Every PPM in the line data is on the 500 scale (EC × 500); 700 is × 1.4 and EC is mS/cm.
export const PPM_SCALES = ['500', '700', 'ec'];
export const toScale = (ppm, scale) => (scale === 'ec' ? ppm / 500 : scale === '700' ? ppm * 1.4 : ppm);
export const fromScale = (v, scale) => (scale === 'ec' ? v * 500 : scale === '700' ? v / 1.4 : v);
export const ppmUnit = (scale) => (scale === 'ec' ? 'EC' : 'ppm');
/** A 500-scale PPM as the meter shows it: EC to two decimals, ppm to whole numbers, no unit. */
export const ppmNumber = (ppm, scale) => (scale === 'ec' ? toScale(ppm, scale).toFixed(2) : String(Math.round(toScale(ppm, scale))));
export const fmtPpm = (ppm, scale) => `${ppmNumber(ppm, scale)} ${ppmUnit(scale)}`;
export const fmtPpmRange = ([lo, hi], scale) => `${ppmNumber(lo, scale)}–${ppmNumber(hi, scale)}`;

/**
 * Tonight's mix as plain text to paste into notes. `steps` are what the checklist shows, in mixing order:
 * { name, ml } with ml already formatted, or { ph: '5.5–6.0' }. The nudge shows only when it isn't 100%.
 * `ppm` and `target` are already in the meter's scale, such as '473 ppm' and '400–500', or null for a line with no PPM.
 */
export function mixText({ week, intensity, strength, volume, line, steps, ppm, target }) {
  const heading = [week, strength === 100 ? intensity : `${intensity} ${strength}%`, volume, line].join(' · ');
  if (!steps.some((s) => !s.ph)) return `${heading}\nNothing to add this week: plain pH-adjusted water.`;
  return [heading, ...steps.map((s) => (s.ph ? `then pH to ${s.ph}` : `${s.name} ${s.ml} mL`)),
    ...(ppm ? [`≈ ${ppm} (target ${target})`] : [])].join('\n');
}

/**
 * Doses to top up a part-empty reservoir. Volumes in gallons, PPM on the 500 scale; `perGal` is this week's
 * mL per gallon for each line bottle, `factors` their PPM per mL/gal (null counts as 0). Every bottle is scaled by
 * one factor, keeping this week's ratio, so the whole reservoir lands mid-target with the new water counted at
 * `waterPpm`. Returns { ml: { id: mL }, lands, enough }, or null for bad numbers. `enough` is true when plain water
 * already lands at or above the middle; ml is also empty when this week's mix adds no PPM, with `enough` false.
 */
export function topUp({ leftGal, nowPpm, addGal, waterPpm, target: [lo, hi], perGal, factors }) {
  const ok = (n) => Number.isFinite(n) && n >= 0;
  if (![leftGal, nowPpm, addGal].every(ok) || leftGal + addGal <= 0) return null;
  const total = leftGal + addGal;
  const plain = (nowPpm * leftGal + waterPpm * addGal) / total;
  const mixPpm = Object.entries(perGal).reduce((s, [id, ml]) => s + ml * (factors[id] ?? 0), 0);
  const need = (lo + hi) / 2 - plain;
  if (need <= 0 || mixPpm <= 0) return { ml: {}, lands: plain, enough: need <= 0 };
  const k = need / mixPpm; // share of a full-strength dose, per gallon of the whole reservoir
  const ml = {};
  for (const [id, perGalMl] of Object.entries(perGal)) if (perGalMl > 0) ml[id] = perGalMl * k * total;
  return { ml, lands: plain + k * mixPpm, enough: false };
}

/**
 * The top-up as the page lists it. `left` and `add` are in `unit` ('L' or 'gal'), PPM on the 500 scale.
 * `order` is the mixing order with 'ph'; `perGal` and `factors` are the line bottles this week (as for topUp);
 * `extraPerGal` the every-fill extras this week, dosed for the added water only, as for any fresh water.
 * Returns { steps: [{ id, ml } | { ph: true }], lands, enough }, steps empty when nothing is poured, or null.
 */
export function topUpSteps({ left, add, unit, nowPpm, waterPpm, target, order, perGal, factors, extraPerGal }) {
  const gal = (v) => (unit === 'gal' ? v : toGallons(v));
  const addGal = gal(add);
  const t = topUp({ leftGal: gal(left), nowPpm, addGal, waterPpm, target, perGal, factors });
  if (!t) return null;
  const steps = [];
  for (const id of order) {
    if (id === 'ph') { steps.push({ ph: true }); continue; }
    const ml = t.ml[id] ?? (extraPerGal[id] > 0 ? extraPerGal[id] * addGal : 0);
    if (ml > 0) steps.push({ id, ml });
  }
  return { steps: steps.some((s) => !s.ph) ? steps : [], lands: t.lands, enough: t.enough };
}
