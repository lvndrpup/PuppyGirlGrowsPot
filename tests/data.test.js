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

  test(`${file}: weeks have a label, stage, name and a PPM range (none for a line with no PPM)`, () => {
    assert.ok(line.weeks.length > 0);
    for (const w of line.weeks) {
      assert.ok(w.label && w.name && ['grow', 'bloom'].includes(w.stage), JSON.stringify(w));
      if (line.noPpm) assert.ok(!('ppm' in w), JSON.stringify(w));
      else assert.ok(Array.isArray(w.ppm) && w.ppm.length === 2 && w.ppm[0] <= w.ppm[1], JSON.stringify(w));
    }
  });

  test(`${file}: a line with no PPM says why, and has no PPM factors, targets or starting water`, () => {
    if (!('noPpm' in line)) return;
    assert.ok(typeof line.noPpm === 'string' && line.noPpm.length > 0);
    assert.ok(Object.values(line.products).every((p) => p.ppmPerMlGal === null));
    for (const k of ['targetsFromSchedule', 'waterPpm']) assert.ok(!(k in line), k);
  });

  test(`${file}: every product has a name, colour, PPM factor and default`, () => {
    for (const [id, p] of Object.entries(line.products)) {
      assert.ok(p.name, id);
      assert.match(p.color, /^#[0-9a-f]{6}$/i, id);
      if (!line.noPpm) assert.ok(Number.isFinite(p.ppmPerMlGal) && p.ppmPerMlGal >= 0, id);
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

// Purpinator moved to the extras on 2026-12-03, so the line no longer has the live site's Purpinator row.
test('GH doses equal the live site as of 2025-11-21', () => {
  const live = readJson('tests/fixtures/live-2025-11-21-feeding_schedules.json');
  const liveName = {
    'armor-si': 'Armor Si', calimagic: 'CALiMAGic', floramicro: 'FloraMicro', floragro: 'FloraGro',
    florabloom: 'FloraBloom', ripen: 'Ripen', 'liquid-koolbloom': 'Liquid KoolBloom',
    'floralicious-plus': 'Floralicious Plus', 'rapid-start': 'RapidStart',
  };
  const line = gh();
  assert.deepEqual(Object.keys(line.schedules).sort(), Object.keys(live).sort());
  for (const [intensity, schedule] of Object.entries(line.schedules)) {
    assert.deepEqual(Object.keys(schedule).sort(), Object.keys(liveName).sort());
    for (const [id, doses] of Object.entries(schedule)) assert.deepEqual(doses, live[intensity][liveName[id]], `${intensity} ${id}`);
  }
});

test('GH starts with Floralicious Plus off, everything else on', () => {
  const off = Object.entries(gh().products).filter(([, p]) => !p.on).map(([id]) => id).sort();
  assert.deepEqual(off, ['floralicious-plus']);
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

test('soil is pH 5.8–6.2, low confidence, and every GH line lists it', () => {
  assert.deepEqual(media.soil.phTarget, [5.8, 6.2]);
  assert.equal(media.soil.confidence, 'low');
  const gh = lineFiles().map((f) => readJson(`site/data/lines/${f}`)).filter((l) => l.name.startsWith('General Hydroponics'));
  assert.equal(gh.length, 3);
  for (const l of gh) assert.ok(l.media.includes('soil'), l.id);
});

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
const KINDS = ['conditioner', 'cleaner', 'microbes', 'enzyme', 'additive', 'flush'];

for (const [id, x] of Object.entries(extras)) {
  test(`extras.json ${id}: a dose, how it's dosed, stages, mixing slot and a source`, () => {
    assert.ok(x.name, id);
    assert.match(x.color, /^#[0-9a-f]{6}$/i, id);
    assert.ok(x.ppmPerMlGal === null || (Number.isFinite(x.ppmPerMlGal) && x.ppmPerMlGal >= 0), `${id}: ppmPerMlGal`);
    assert.equal(typeof x.on, 'boolean', id);
    // One dose for every week of its stages, or a dose per week label.
    if ('byWeek' in x) assert.ok(Object.values(x.byWeek).every((d) => Number.isFinite(d) && d >= 0), `${id}: byWeek`);
    // No dose (null) only for an as-needed extra whose dose depends on the bottle; never guessed as 0.
    else if (x.dose === null) assert.equal(x.doseBasis, 'asNeeded', `${id}: a null dose must be as-needed`);
    else assert.ok(Number.isFinite(x.dose) && x.dose > 0, `${id}: dose`);
    assert.ok(KINDS.includes(x.kind), `${id}: kind`);
    for (const c of x.clashes ?? []) assert.ok(KINDS.includes(c.kind) && c.note, `${id}: clashes`);
    assert.equal('densityGPerMl' in x, 'analysis' in x, `${id}: densityGPerMl and analysis go together`);
    assert.ok(['perFill', 'asNeeded'].includes(x.doseBasis), `${id}: doseBasis`);
    assert.ok(x.stages.length > 0 && x.stages.every((s) => ['grow', 'bloom'].includes(s)), `${id}: stages`);
    assert.ok(['water', 'beforePh', 'afterPh'].includes(x.mixSlot), `${id}: mixSlot`);
    assert.ok(x.note && x.source?.label && isLink(x.source), `${id}: note and source`);
    for (const file of lineFiles()) {
      assert.ok(!(id in readJson(`site/data/lines/${file}`).products), `${id} clashes with a product in ${file}`);
    }
  });
}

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

test("GH's 3- and 6-part lines equal GH's charts as read on 2026-12-03", () => {
  const chart = readJson('tests/fixtures/gh-flora-3-and-6-part-2026-12-03.json');
  for (const parts of ['3', '6']) {
    const line = readJson(`site/data/lines/gh-flora-${parts}-part.json`);
    const { source, ...tiers } = chart[`${parts}-part`];
    assert.equal(line.source.url, source);
    assert.deepEqual(Object.keys(line.schedules).sort(), Object.keys(tiers).sort());
    for (const [tier, doses] of Object.entries(tiers)) {
      const byName = Object.fromEntries(Object.entries(line.schedules[tier]).map(([id, d]) => [line.products[id].name, d]));
      assert.deepEqual(byName, doses, `${parts}-part ${tier}`);
    }
    assert.ok(Object.values(line.products).every((p) => p.on), `${parts}-part: every bottle starts on`);
  }
});

test("CANNA AQUA equals CANNA's US chart as read on 2026-12-03, with targets of EC total × 500 ± 100", () => {
  const chart = readJson('tests/fixtures/canna-aqua-2026-12-03.json');
  const line = readJson('site/data/lines/canna-aqua.json');
  assert.equal(line.source.url, chart.source);
  const byName = Object.fromEntries(Object.entries(line.schedules.medium).map(([id, d]) => [line.products[id].name, d]));
  assert.deepEqual(byName, chart.medium);
  const ppm = chart.ecTotal.map((ec) => Math.round(ec * 500));
  assert.deepEqual(line.weeks.map((w) => w.ppm), ppm.map((p) => [Math.max(0, p - 100), p + 100]));
});

test("Heavy 16 equals Heavy 16's chart as read on 2026-12-03, and each bottle adds up to the chart's total", () => {
  const chart = readJson('tests/fixtures/heavy-16-2026-12-03.json');
  const line = readJson('site/data/lines/heavy-16.json');
  assert.equal(line.source.url, chart.source);
  const byName = Object.fromEntries(Object.entries(line.schedules.medium).map(([id, d]) => [line.products[id].name, d]));
  assert.deepEqual(byName, chart.medium);
  for (const [name, d] of Object.entries(byName)) assert.equal(d.reduce((a, b) => a + b, 0), chart.totals[name], name);
});

for (const id of ['house-and-garden', 'botanicare-pure-blend-pro', 'emerald-harvest-2-part', 'emerald-harvest-3-part']) {
  test(`${id} equals its maker's chart as read on 2026-12-03`, () => {
    const chart = readJson(`tests/fixtures/${id}-2026-12-03.json`);
    const line = readJson(`site/data/lines/${id}.json`);
    assert.equal(line.source.url, chart.source);
    const byName = Object.fromEntries(Object.entries(line.schedules.medium).map(([p, d]) => [line.products[p].name, d]));
    assert.deepEqual(byName, chart.medium);
  });
}

test("House & Garden's optional bottles start off, and pH comes after A and B, before the rest", () => {
  const line = readJson('site/data/lines/house-and-garden.json');
  assert.deepEqual(Object.keys(line.products).filter((id) => !line.products[id].on).sort(), ['algen-extract', 'nitrogen-boost']);
  assert.deepEqual(line.mixOrder.slice(0, 3), ['aqua-flakes-a', 'aqua-flakes-b', 'ph']);
});

test('GH lines have a feed guide for each of their feeds', () => {
  for (const file of ['general-hydroponics.json', 'gh-flora-3-part.json', 'gh-flora-6-part.json']) {
    const line = readJson(`site/data/lines/${file}`);
    assert.deepEqual(Object.keys(line.feedGuide).sort(), Object.keys(line.schedules).sort(), file);
    for (const g of Object.values(line.feedGuide)) assert.ok(typeof g === 'string' && g.length > 0, file);
  }
});

test("Purpinator is an extra now, off to start, dosed by week from GH's chart", () => {
  const p = extras.purpinator;
  assert.equal(p.on, false);
  assert.deepEqual(Object.values(p.byWeek), [2, 2, 2, 2, 6, 6, 6, 6, 6, 20, 20, 20, 20]);
  assert.ok(!('purpinator' in gh().products));
});

test("Terpinator is an extra, off to start, dosed by week from GH's chart, flush included", () => {
  const t = extras.terpinator;
  assert.equal(t.on, false);
  assert.equal(t.ppmPerMlGal, null);
  assert.deepEqual(Object.values(t.byWeek), [5, 5, 5, 5, 10, 10, 15, 15, 25, 25, 25, 25, 25]);
});
