import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAL_TO_L, toLitres, toGallons, cleanVolume, volumeFromInput, scaledDose, tapReduction, weekDoses, extraDoses, mixOrderWith, estimatedPpm, npk, mixText, toScale, fromScale, fmtPpm, fmtPpmRange, topUp, topUpSteps, weekTargets, targetsWithExtras, clashNotes, neededDose, softWaterNeedsCalmag } from '../site/js/calc.js';
import { gh, readJson } from './helpers.js';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const defaultsOn = (line) => new Set(Object.entries(line.products).filter(([, p]) => p.on).map(([id]) => id));

test('litres and gallons round trip', () => {
  assert.equal(GAL_TO_L, 3.78541);
  close(toLitres(1), 3.78541);
  close(toGallons(toLitres(5)), 5);
});

test('bad volume falls back to 1, never NaN or negative', () => {
  for (const v of ['', 0, -2, 'x', NaN, Infinity, null, undefined]) assert.equal(cleanVolume(v), 1);
  assert.equal(cleanVolume('2.5'), 2.5);
});

test('scaled dose: 1 gal is the schedule dose, 1 L is dose / 3.78541', () => {
  close(scaledDose(3.8, 1, 'gal'), 3.8);
  close(scaledDose(3.8, 1, 'L'), 3.8 / 3.78541);
  close(scaledDose(3.8, 5, 'gal'), 19);
});

test('tap reduction for the default 12 ppm water is 0.065 mL/gal', () => {
  const r = tapReduction(12, { caPpmPerMlGal: 96, mgPpmPerMlGal: 29 });
  assert.equal(r.toFixed(3), '0.065');
  assert.equal(tapReduction(0, { caPpmPerMlGal: 96, mgPpmPerMlGal: 29 }), 0);
});

test('light week 1 with the defaults estimates 430.8 ppm', () => {
  const line = gh();
  const doses = weekDoses(line, 'light', defaultsOn(line), { startPpm: 12, tapAdjust: false });
  close(estimatedPpm(line, doses, 12)[0], 12 + 1.7 * 115 + 1.7 * 63 + 1.7 * 46 + 1 * 38, 1e-6);
});

test('off products are left out of doses and PPM', () => {
  const line = gh();
  const on = defaultsOn(line);
  const doses = weekDoses(line, 'light', on, { startPpm: 12, tapAdjust: false });
  assert.ok(!('floralicious-plus' in doses));
  const withArmor = estimatedPpm(line, doses, 12);
  on.delete('armor-si');
  const without = estimatedPpm(line, weekDoses(line, 'light', on, { startPpm: 12, tapAdjust: false }), 12);
  close(withArmor[1] - without[1], 2.5 * 18, 1e-9);
});

test('every product off: PPM is the starting water PPM every week', () => {
  const line = gh();
  const doses = weekDoses(line, 'light', new Set(), { startPpm: 12, tapAdjust: false });
  assert.deepEqual(doses, {});
  assert.deepEqual(estimatedPpm(line, doses, 12), Array(13).fill(12));
});

test('tap adjust lowers cal-mag and clamps at 0 for very hard water', () => {
  const line = gh();
  const on = defaultsOn(line);
  const soft = weekDoses(line, 'light', on, { startPpm: 12, tapAdjust: true });
  close(soft.calimagic[1], 1.8 - tapReduction(12, line.products.calimagic.calmag));
  assert.equal(soft.calimagic[0], 0);
  const hard = weekDoses(line, 'light', on, { startPpm: 2000, tapAdjust: true });
  assert.deepEqual(hard.calimagic, Array(13).fill(0));
  assert.deepEqual(hard.floramicro, line.schedules.light.floramicro);
});

test('tap adjust off leaves cal-mag exactly as scheduled', () => {
  const line = gh();
  const doses = weekDoses(line, 'medium', defaultsOn(line), { startPpm: 500, tapAdjust: false });
  assert.deepEqual(doses.calimagic, line.schedules.medium.calimagic);
});

test('typed volume keeps its unit; a bad one falls back to 1 L, never 1 gal', () => {
  assert.deepEqual(volumeFromInput('5', 'gal'), { volume: 5, unit: 'gal' });
  assert.deepEqual(volumeFromInput('2.5', 'L'), { volume: 2.5, unit: 'L' });
  for (const bad of ['', '0', '-1', 'e', '-']) {
    assert.deepEqual(volumeFromInput(bad, 'gal'), { volume: 1, unit: 'L' }, bad);
    assert.deepEqual(volumeFromInput(bad, 'L'), { volume: 1, unit: 'L' }, bad);
  }
});

test('strength scales every dose; 100 or left out means as scheduled', () => {
  const line = gh(); const on = defaultsOn(line); const water = { startPpm: 12, tapAdjust: false };
  const plain = weekDoses(line, 'medium', on, water);
  assert.deepEqual(weekDoses(line, 'medium', on, { ...water, strength: 100 }), plain);
  const hot = weekDoses(line, 'medium', on, { ...water, strength: 120 });
  for (const id of Object.keys(plain)) plain[id].forEach((d, w) => close(hot[id][w], d * 1.2));
});

test('strength scales after the tap-water cut, not before', () => {
  const line = gh(); const on = defaultsOn(line); const water = { startPpm: 300, tapAdjust: true };
  const cut = weekDoses(line, 'medium', on, water);
  const hot = weekDoses(line, 'medium', on, { ...water, strength: 150 });
  for (const id of Object.keys(cut)) cut[id].forEach((d, w) => close(hot[id][w], d * 1.5));
});

test('a strength that is not a positive number is refused, not guessed', () => {
  const line = gh(); const on = defaultsOn(line);
  for (const strength of [0, -10, NaN, '120']) {
    assert.throws(() => weekDoses(line, 'medium', on, { startPpm: 12, tapAdjust: false, strength }), /strength/);
  }
});

test('N-P-K: mL/gal x density x label % x 10 / 3.78541, summed over the bottles that are on', () => {
  const line = gh();
  // 1 mL/gal of FloraMicro (5-0-1, 1.15 g/mL) and 2 mL/gal of FloraBloom (0-5-4, 1.15 g/mL)
  const doses = { floramicro: [1], florabloom: [2] };
  const [n, p, k] = npk(line, doses, 0);
  close(n, (1 * 1.15 * 5 * 10) / GAL_TO_L);
  close(p, (2 * 1.15 * 5 * 10) / GAL_TO_L);
  close(k, (1 * 1.15 * 1 * 10 + 2 * 1.15 * 4 * 10) / GAL_TO_L);
  assert.deepEqual(npk(line, {}, 0), [0, 0, 0]);
});

for (const id of ['canna-coco', 'canna-aqua']) test(`${id} as charted, with water at the PPM CANNA assumes, lands inside every week's target`, () => {
  const line = readJson(`site/data/lines/${id}.json`);
  const on = new Set(Object.keys(line.products));
  const doses = weekDoses(line, 'medium', on, { startPpm: line.waterPpm, tapAdjust: false });
  estimatedPpm(line, doses, line.waterPpm).forEach((v, w) => {
    const [lo, hi] = line.weeks[w].ppm;
    assert.ok(v >= lo && v <= hi, `${line.weeks[w].label}: ${v} not in ${lo}–${hi}`);
  });
});

test('extraDoses: per-fill extras that are on, by stage; as-needed and off extras never', () => {
  const line = { weeks: [{ stage: 'grow' }, { stage: 'bloom' }, { stage: 'bloom' }] };
  const extras = {
    root: { dose: 2, doseBasis: 'perFill', stages: ['grow', 'bloom'] },
    late: { dose: 3, doseBasis: 'perFill', stages: ['bloom'] },
    flush: { dose: 10, doseBasis: 'asNeeded', stages: ['bloom'] },
    off: { dose: 5, doseBasis: 'perFill', stages: ['grow'] },
  };
  assert.deepEqual(extraDoses(line, extras, { root: true, late: true, flush: true, off: false }), { root: [2, 2, 2], late: [0, 3, 3] });
});

test('estimatedPpm counts an extra with no PPM factor as nothing', () => {
  const line = { weeks: [{}], products: { a: { ppmPerMlGal: 10 }, x: { ppmPerMlGal: null } } };
  assert.equal(estimatedPpm(line, { a: [2], x: [5] }, 12)[0], 32);
});

test('mixOrderWith slots extras that are on around the line bottles and pH', () => {
  const line = { mixOrder: ['a', 'b', 'ph', 'c'] };
  const extras = { w: { mixSlot: 'water' }, pre: { mixSlot: 'beforePh' }, post: { mixSlot: 'afterPh' }, off: { mixSlot: 'water' } };
  assert.deepEqual(mixOrderWith(line, extras, { w: true, pre: true, post: true, off: false }), ['w', 'a', 'b', 'pre', 'ph', 'c', 'post']);
  assert.deepEqual(mixOrderWith(line, extras, {}), ['a', 'b', 'ph', 'c']);
});

const mix = {
  week: 'Grow week 3', intensity: 'light', strength: 100, volume: '5 gal', line: 'General Hydroponics Flora series',
  steps: [{ name: 'FloraMicro', ml: '19' }, { ph: '5.5–6.0' }, { name: 'Rapid Start', ml: '5' }], ppm: '1297 ppm', target: '1000–1400',
};

test('mix text: heading, products in order with the pH step, then the estimate', () => {
  assert.equal(mixText(mix), [
    'Grow week 3 · light · 5 gal · General Hydroponics Flora series',
    'FloraMicro 19 mL',
    'then pH to 5.5–6.0',
    'Rapid Start 5 mL',
    '≈ 1297 ppm (target 1000–1400)',
  ].join('\n'));
});

test('mix text: a line with no PPM ends at the last step, with no estimate line', () => {
  const lines = mixText({ ...mix, ppm: null, target: null }).split('\n');
  assert.doesNotMatch(lines.at(-1), /≈|target/);
  assert.equal(lines.length, mixText(mix).split('\n').length - 1);
});

test('mix text: the nudge shows in the heading only when it is not 100%', () => {
  assert.match(mixText({ ...mix, intensity: 'medium', strength: 110 }).split('\n')[0], /· medium 110% ·/);
  assert.doesNotMatch(mixText(mix).split('\n')[0], /%/);
});

test('mix text: nothing to pour gives the heading and plain water, no pH line or estimate', () => {
  assert.equal(mixText({ ...mix, steps: [{ ph: '5.5–6.0' }] }),
    'Grow week 3 · light · 5 gal · General Hydroponics Flora series\nNothing to add this week: plain pH-adjusted water.');
});

test('meter scales: 500 as is, 700 is × 1.4 in whole ppm, EC is ÷ 500 to two decimals', () => {
  assert.equal(fmtPpm(473, '500'), '473 ppm');
  assert.equal(fmtPpm(473, '700'), '662 ppm');
  assert.equal(fmtPpm(473, 'ec'), '0.95 EC');
  assert.equal(fmtPpmRange([400, 500], '700'), '560–700');
  assert.equal(fmtPpmRange([400, 500], 'ec'), '0.80–1.00');
  assert.equal(fmtPpmRange([400, 500], '500'), '400–500');
});

test('meter scales: starting water typed on a 700 or EC meter goes back to the 500 scale', () => {
  close(fromScale(140, '700'), 100);
  close(fromScale(0.4, 'ec'), 200);
  assert.equal(fromScale(300, '500'), 300);
  for (const s of ['500', '700', 'ec']) close(fromScale(toScale(321, s), s), 321);
});

const tank = { leftGal: 2, nowPpm: 300, addGal: 3, waterPpm: 12, target: [400, 500], perGal: { a: 2, b: 1 }, factors: { a: 100, b: 50 } };

test('top-up: this week\'s ratio, scaled by one factor so the whole reservoir lands mid-target', () => {
  // Plain water would land at (2 × 300 + 3 × 12) / 5 = 127.2; the mix adds 250 ppm per full-strength gallon.
  const t = topUp(tank);
  const k = (450 - 127.2) / 250;
  close(t.ml.a, 2 * k * 5);
  close(t.ml.b, 1 * k * 5);
  close(t.ml.a / t.ml.b, 2);
  close(t.lands, 450);
});

test('top-up: a reservoir already at or above the middle gets plain water, and says where it lands', () => {
  const t = topUp({ ...tank, leftGal: 4, nowPpm: 900, addGal: 1 });
  assert.deepEqual(t.ml, {});
  close(t.lands, (4 * 900 + 12) / 5);
});

test('top-up: a week with nothing to add (or no PPM in the mix) gets plain water', () => {
  assert.deepEqual(topUp({ ...tank, perGal: {} }).ml, {});
  assert.deepEqual(topUp({ ...tank, factors: { a: 0, b: null } }).ml, {});
});

test('top-up: no water at all, or a missing number, gives nothing to show', () => {
  assert.equal(topUp({ ...tank, leftGal: 0, addGal: 0 }), null);
  for (const k of ['leftGal', 'nowPpm', 'addGal']) {
    for (const bad of [NaN, -1, Infinity]) assert.equal(topUp({ ...tank, [k]: bad }), null, `${k} ${bad}`);
  }
});

const steps = { left: 2, add: 3, unit: 'gal', nowPpm: 300, waterPpm: 12, target: [400, 500], order: ['a', 'ph', 'x', 'b'],
  perGal: { a: 2, b: 1 }, factors: { a: 100, b: 50 }, extraPerGal: { x: 2 } };

test('top-up steps: bottles in mixing order with pH, every-fill extras dosed for the added water only', () => {
  const t = topUpSteps(steps);
  const k = (450 - 127.2) / 250;
  assert.deepEqual(t.steps.map((s) => s.id ?? 'ph'), ['a', 'ph', 'x', 'b']);
  close(t.steps[0].ml, 2 * k * 5);
  close(t.steps[2].ml, 2 * 3); // 2 mL/gal × 3 gal added, not × 5
  assert.equal(t.enough, false);
});

test('top-up steps: litres in give the same reservoir as the same water in gallons', () => {
  const inL = topUpSteps({ ...steps, unit: 'L', left: toLitres(2), add: toLitres(3) });
  const inGal = topUpSteps(steps);
  inL.steps.forEach((s, i) => { if (!s.ph) close(s.ml, inGal.steps[i].ml); });
  close(inL.lands, inGal.lands);
});

test('top-up steps: strong enough is told apart from a week whose mix adds no PPM', () => {
  const strong = topUpSteps({ ...steps, left: 4, nowPpm: 900, add: 1 });
  assert.equal(strong.enough, true);
  assert.deepEqual(strong.steps.map((s) => s.id ?? 'ph'), ['ph', 'x']); // the extra still goes in the new water
  const weak = topUpSteps({ ...steps, nowPpm: 100, factors: {}, extraPerGal: {} });
  assert.equal(weak.enough, false);
  assert.deepEqual(weak.steps, []);
  assert.ok(weak.lands < 400);
  assert.equal(topUpSteps({ ...steps, add: NaN }), null);
});

test('Flora targets follow the schedule: estimate without water, ±10%, to 10 ppm; the flush keeps 0–200', () => {
  const line = gh();
  const t = weekTargets(line, 'medium');
  assert.deepEqual(t[0], [420, 510]); // G1 medium estimates 464
  assert.deepEqual(t[9], [740, 900]); // B6 medium estimates 819
  assert.deepEqual(t[12], [0, 200]); // flush: nothing in the schedule
  weekTargets(line, 'aggressive').forEach(([lo], i) => { if (i < 12) assert.ok(lo > t[i][0], `week ${i + 1}`); });
});

test('a by-the-book feed lands on target every week with RO water', () => {
  const line = gh();
  const on = new Set(Object.keys(line.products).filter((id) => line.products[id].on));
  for (const feed of ['light', 'medium', 'aggressive']) {
    const est = estimatedPpm(line, weekDoses(line, feed, on, { startPpm: 12, tapAdjust: false }), 12);
    weekTargets(line, feed).forEach(([lo, hi], i) => {
      if (est[i] > 12) assert.ok(est[i] >= lo && est[i] <= hi, feed + ' week ' + (i + 1) + ': ' + est[i] + ' vs ' + lo + '–' + hi);
    });
  }
});

test('lines without targetsFromSchedule keep their written targets', () => {
  const line = gh();
  delete line.targetsFromSchedule;
  assert.deepEqual(weekTargets(line, 'light'), line.weeks.map((w) => w.ppm));
});

test('clash notes: Cleanse with Hydroguard in one fill, once; not alone, not with an as-needed extra or a 0 dose', () => {
  const extras = readJson('site/data/extras.json');
  const d = { 'athena-cleanse': [2, 2], hydroguard: [2, 0] };
  const notes = clashNotes(extras, { 'athena-cleanse': true, hydroguard: true }, d, 0);
  assert.equal(notes.length, 1);
  assert.match(notes[0], /Don't use Cleanse.*microbes.*switch the other off/);
  assert.deepEqual(clashNotes(extras, { 'athena-cleanse': true }, d, 0), []);
  assert.deepEqual(clashNotes(extras, { 'athena-cleanse': true, hydroguard: true }, d, 1), []); // no Hydroguard this week
  assert.deepEqual(clashNotes(extras, { 'athena-cleanse': true, 'water-conditioner': true }, { ...d, 'water-conditioner': [1, 1] }, 0), []);
  const twice = { a: { doseBasis: 'perFill', kind: 'cleaner', clashes: [{ kind: 'microbes', note: 'n' }] }, b: { doseBasis: 'perFill', kind: 'cleaner', clashes: [{ kind: 'microbes', note: 'n' }] }, m: { doseBasis: 'perFill', kind: 'microbes' } };
  assert.deepEqual(clashNotes(twice, { a: true, b: true, m: true }, { a: [1], b: [1], m: [1] }, 0), ['n']);
});

test("an as-needed extra with no dose says the bottle's dose, never a number", () => {
  const fmt = (d) => String(d);
  assert.equal(neededDose({ dose: null }, fmt), "your bottle's dose");
  assert.equal(neededDose({ dose: 10 }, fmt), '10 mL');
  assert.equal(neededDose(readJson('site/data/extras.json')['water-conditioner'], () => { throw new Error('formatted a null dose'); }), "your bottle's dose");
});

test("a by-week extra doses its week, 0 for weeks it doesn't list or stages it skips", () => {
  const line = { weeks: [{ label: 'G1', stage: 'grow' }, { label: 'B1', stage: 'bloom' }, { label: 'B2', stage: 'bloom' }] };
  const extras = { p: { doseBasis: 'perFill', stages: ['bloom'], byWeek: { G1: 9, B1: 6 } } };
  assert.deepEqual(extraDoses(line, extras, { p: true }).p, [0, 6, 0]);
});

test('targets with extras: Purpinator on raises each week by its PPM; Terpinator (no PPM) and off extras add nothing', () => {
  const line = gh();
  const extras = readJson('site/data/extras.json');
  const base = weekTargets(line, 'medium');
  assert.deepEqual(targetsWithExtras(line, 'medium', extras, {}), base);
  assert.deepEqual(targetsWithExtras(line, 'medium', extras, { terpinator: true, hydroguard: true }), base);
  const withP = targetsWithExtras(line, 'medium', extras, { purpinator: true });
  assert.deepEqual(withP[9], [base[9][0] + 580, base[9][1] + 580]); // B6: 20 mL/gal x 29
  assert.deepEqual(withP[12], [580, 780]); // flush: GH doses Purpinator here too
  const on = new Set(Object.keys(line.products).filter((id) => line.products[id].on));
  const doses = { ...weekDoses(line, 'medium', on, { startPpm: 0, tapAdjust: false }), ...extraDoses(line, extras, { purpinator: true }) };
  const est = estimatedPpm({ ...line, products: { ...line.products, ...extras } }, doses, 0)[9];
  assert.ok(est >= withP[9][0] && est <= withP[9][1], `${est} vs ${withP[9]}`);
});

test("GH's 3- and 6-part charts: targets move with the feed, and the flush keeps its written target", () => {
  for (const parts of [3, 6]) {
    const line = readJson(`site/data/lines/gh-flora-${parts}-part.json`);
    const light = weekTargets(line, 'light'); const aggressive = weekTargets(line, 'aggressive');
    for (let i = 0; i < 12; i++) assert.ok(aggressive[i][0] > light[i][0], `${parts}-part week ${i + 1}`);
    assert.deepEqual(light[12], line.weeks[12].ppm);
  }
});


test('soft water with every cal-mag switch off needs a reminder', () => {
  for (const [ppm, on, want] of [
    [12, [false], true], [12, [true], false], [300, [false], false],
    [199, [false], true], [200, [false], false], [12, [false, true], false], [12, [], false],
  ]) assert.equal(softWaterNeedsCalmag(ppm, on), want, `${ppm} ${on}`);
});
