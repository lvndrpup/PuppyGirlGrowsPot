import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, lineFiles, gh } from './helpers.js';

const lines = readJson('site/data/lines.json');

test('every entry in lines.json has a file, and every file is listed', () => {
  const files = lineFiles().map((f) => f.replace(/\.json$/, '')).sort();
  assert.deepEqual(lines.map((l) => l.id).sort(), files);
});

for (const file of lineFiles()) {
  const line = readJson(`site/data/lines/${file}`);
  const ids = Object.keys(line.products);

  test(`${file}: id matches the file name`, () => assert.equal(`${line.id}.json`, file));

  test(`${file}: weeks have a label, stage, name and a PPM range`, () => {
    assert.ok(line.weeks.length > 0);
    for (const w of line.weeks) {
      assert.ok(w.label && w.name && ['grow', 'bloom'].includes(w.stage), JSON.stringify(w));
      assert.ok(Array.isArray(w.ppm) && w.ppm.length === 2 && w.ppm[0] <= w.ppm[1], JSON.stringify(w));
    }
  });

  test(`${file}: every product has a name, colour, PPM factor and default`, () => {
    for (const [id, p] of Object.entries(line.products)) {
      assert.ok(p.name, id);
      assert.match(p.color, /^#[0-9a-f]{6}$/i, id);
      assert.ok(Number.isFinite(p.ppmPerMlGal) && p.ppmPerMlGal >= 0, id);
      assert.equal(typeof p.on, 'boolean', id);
      if (p.calmag) assert.ok(p.calmag.caPpmPerMlGal > 0 && p.calmag.mgPpmPerMlGal > 0, id);
      // N-P-K needs the label: density and analysis (a nutrient the label doesn't list is 0%). A line without
      // label data leaves both out, and the page says N-P-K isn't available.
      assert.equal('densityGPerMl' in p, 'analysis' in p, `${id}: densityGPerMl and analysis go together`);
      if (!('analysis' in p)) continue;
      assert.ok(Number.isFinite(p.densityGPerMl) && p.densityGPerMl > 0, `${id}: densityGPerMl`);
      assert.ok(p.analysis && typeof p.analysis === 'object', `${id}: analysis`);
      for (const v of Object.values(p.analysis)) assert.ok(Number.isFinite(v) && v >= 0, `${id}: analysis`);
    }
  });

  test(`${file}: says whether it's tested or a manufacturer's chart, with the chart cited`, () => {
    assert.ok(['tested', 'manufacturer'].includes(line.status), line.status);
    if (line.status !== 'manufacturer') return;
    const s = line.source;
    for (const k of ['publisher', 'title', 'version', 'units']) assert.ok(s?.[k], `source.${k}`);
    assert.match(s.url, /^https:\/\//);
    assert.match(s.retrieved, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(['official', 'retailer'].includes(s.hostedBy), 'source.hostedBy');
  });

  test(`${file}: targets and PPM factors are on the 500 scale, which the page converts from`, () => {
    assert.equal(line.ppmScale, 500);
  });

  test(`${file}: targetsFromSchedule, if given, is a percent from 1 to 50`, () => {
    if ('targetsFromSchedule' in line) assert.ok(Number.isFinite(line.targetsFromSchedule) && line.targetsFromSchedule >= 1 && line.targetsFromSchedule <= 50);
  });

  test(`${file}: a starting water PPM, if the chart assumes one, is a number`, () => {
    if ('waterPpm' in line) assert.ok(Number.isFinite(line.waterPpm) && line.waterPpm >= 0);
  });

  test(`${file}: has one to three schedules, named light, medium or aggressive`, () => {
    const names = Object.keys(line.schedules);
    assert.ok(names.length > 0);
    for (const n of names) assert.ok(['light', 'medium', 'aggressive'].includes(n), n);
  });

  test(`${file}: mixOrder lists every product once, plus ph`, () => {
    assert.deepEqual([...line.mixOrder].sort(), [...ids, 'ph'].sort());
  });

  test(`${file}: every schedule has a dose for every product and week`, () => {
    for (const [intensity, schedule] of Object.entries(line.schedules)) {
      assert.deepEqual(Object.keys(schedule).sort(), [...ids].sort(), intensity);
      for (const [id, doses] of Object.entries(schedule)) {
        assert.equal(doses.length, line.weeks.length, `${intensity} ${id}`);
        for (const d of doses) assert.ok(Number.isFinite(d) && d >= 0, `${intensity} ${id} ${d}`);
      }
    }
  });
}

test('GH doses equal the live site as of 2025-11-21', () => {
  const live = readJson('tests/fixtures/live-2025-11-21-feeding_schedules.json');
  const liveName = {
    'armor-si': 'Armor Si', calimagic: 'CALiMAGic', floramicro: 'FloraMicro', floragro: 'FloraGro',
    florabloom: 'FloraBloom', ripen: 'Ripen', 'liquid-koolbloom': 'Liquid KoolBloom',
    'floralicious-plus': 'Floralicious Plus', purpinator: 'Purpinator', 'rapid-start': 'RapidStart',
  };
  const line = gh();
  assert.deepEqual(Object.keys(line.schedules).sort(), Object.keys(live).sort());
  for (const [intensity, schedule] of Object.entries(line.schedules)) {
    assert.deepEqual(Object.keys(schedule).sort(), Object.keys(liveName).sort());
    for (const [id, doses] of Object.entries(schedule)) assert.deepEqual(doses, live[intensity][liveName[id]], `${intensity} ${id}`);
  }
});

test('GH starts with Floralicious Plus and Purpinator off, everything else on', () => {
  const off = Object.entries(gh().products).filter(([, p]) => !p.on).map(([id]) => id).sort();
  assert.deepEqual(off, ['floralicious-plus', 'purpinator']);
});

const media = readJson('site/data/media.json');
const isLink = (l) => typeof l?.href === 'string' && l.href.startsWith('https://');

for (const [id, m] of Object.entries(media)) {
  test(`media.json ${id}: name, pH range, confidence, sourced notes`, () => {
    assert.ok(m.name, id);
    assert.ok(Array.isArray(m.phTarget) && m.phTarget.length === 2 && m.phTarget[0] < m.phTarget[1], id);
    for (const ph of m.phTarget) assert.ok(ph >= 4 && ph <= 8, `${id}: pH ${ph}`);
    assert.ok(['high', 'medium', 'low'].includes(m.confidence), id);
    assert.ok(m.sources.length > 0 && m.sources.every((s) => s.label && isLink(s)), `${id}: sources`);
    assert.ok(Array.isArray(m.notes) && m.notes.every((n) => n.text && isLink(n)), `${id}: notes`);
  });
}

test('rockwool is pH 5.5–6.0', () => assert.deepEqual(media.rockwool.phTarget, [5.5, 6.0]));

for (const file of lineFiles()) {
  test(`${file}: lists the media it suits, all in media.json`, () => {
    const line = readJson(`site/data/lines/${file}`);
    assert.ok(Array.isArray(line.media) && line.media.length > 0);
    for (const id of line.media) assert.ok(media[id], `${file}: unknown medium "${id}"`);
  });

  test(`${file}: has a week plan for autoflowers and photoperiod plants`, () => {
    const line = readJson(`site/data/lines/${file}`);
    assert.ok(Array.isArray(line.notes));
    assert.ok(line.weekPlan?.auto && line.weekPlan?.photo);
  });
}

const extras = readJson('site/data/extras.json');

for (const [id, x] of Object.entries(extras)) {
  test(`extras.json ${id}: a dose, how it's dosed, stages, mixing slot and a source`, () => {
    assert.ok(x.name, id);
    assert.match(x.color, /^#[0-9a-f]{6}$/i, id);
    assert.ok(x.ppmPerMlGal === null || (Number.isFinite(x.ppmPerMlGal) && x.ppmPerMlGal >= 0), `${id}: ppmPerMlGal`);
    assert.equal(typeof x.on, 'boolean', id);
    assert.ok(Number.isFinite(x.dose) && x.dose > 0, `${id}: dose`);
    assert.ok(['perFill', 'asNeeded'].includes(x.doseBasis), `${id}: doseBasis`);
    assert.ok(x.stages.length > 0 && x.stages.every((s) => ['grow', 'bloom'].includes(s)), `${id}: stages`);
    assert.ok(['water', 'beforePh', 'afterPh'].includes(x.mixSlot), `${id}: mixSlot`);
    assert.ok(x.note && x.source?.label && isLink(x.source), `${id}: note and source`);
    for (const file of lineFiles()) {
      assert.ok(!(id in readJson(`site/data/lines/${file}`).products), `${id} clashes with a product in ${file}`);
    }
  });
}

test("GH's drain-to-waste chart equals the PDF as read on 2026-12-03", () => {
  const chart = readJson('tests/fixtures/gh-simple-drain-to-waste-2026-12-03.json');
  const line = readJson('site/data/lines/gh-flora-drain-to-waste.json');
  assert.deepEqual(Object.keys(line.schedules), ['medium']);
  const byName = Object.fromEntries(Object.entries(line.products).map(([id, p]) => [p.name, id]));
  assert.deepEqual(Object.keys(byName).sort(), Object.keys(chart.doses).sort());
  for (const [name, doses] of Object.entries(chart.doses)) assert.deepEqual(line.schedules.medium[byName[name]], doses, name);
});

test("GH's drain-to-waste chart starts with CALiMAGic off (GH adds it only for coco or RO water)", () => {
  const line = readJson('site/data/lines/gh-flora-drain-to-waste.json');
  assert.deepEqual(Object.entries(line.products).filter(([, p]) => !p.on).map(([id]) => id), ['calimagic']);
});

const watering = readJson('site/data/watering.json');

test('watering.json has drain to waste and recirculating, each with a summary and sourced notes', () => {
  assert.deepEqual(Object.keys(watering).sort(), ['drainToWaste', 'recirculating']);
  for (const [id, w] of Object.entries(watering)) {
    assert.ok(w.name && w.summary, id);
    assert.ok(w.notes.length > 0 && w.notes.every((n) => n.text && isLink(n)), `${id}: notes`);
  }
});

test("a medium's own watering, if it has one, is in watering.json", () => {
  for (const [id, m] of Object.entries(media)) if ('watering' in m) assert.ok(watering[m.watering], id);
  assert.equal(media['water-culture'].watering, 'recirculating');
});

test("GH's drain-to-waste notes don't compare against GH's printed totals", () => {
  const line = readJson('site/data/lines/gh-flora-drain-to-waste.json');
  for (const n of line.notes) assert.doesNotMatch(n, /GH prints|printed|1\.4/, n);
});
