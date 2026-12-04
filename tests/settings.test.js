import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEY, loadSettings, saveSettings, savedLineId } from '../site/js/settings.js';
import { gh, memoryStorage } from './helpers.js';

test('first visit gets the defaults', () => {
  const s = loadSettings(gh(), memoryStorage());
  assert.equal(KEY, 'pggp:settings:v1');
  assert.equal(s.lineId, 'general-hydroponics');
  assert.equal(s.intensity, 'light');
  assert.equal(s.week, 0);
  assert.equal(s.volume, 1);
  assert.equal(s.unit, 'L');
  assert.equal(s.startPpm, 12);
  assert.equal(s.tapAdjust, false);
  assert.equal(s.strength, 100);
  assert.equal(s.bucket, 3.5);
  assert.equal(s.bucketUnit, 'gal');
  const on = s.on['general-hydroponics'];
  assert.equal(on['floralicious-plus'], false);
  assert.equal(Object.values(on).filter(Boolean).length, 8);
});

test('saved choices come back', () => {
  const store = memoryStorage();
  const s = loadSettings(gh(), store);
  s.on['general-hydroponics']['floralicious-plus'] = true;
  s.volume = 5; s.unit = 'gal'; s.week = 6; s.intensity = 'aggressive';
  saveSettings(s, store);
  const back = loadSettings(gh(), store);
  assert.equal(back.on['general-hydroponics']['floralicious-plus'], true);
  assert.equal(back.volume, 5);
  assert.equal(back.unit, 'gal');
  assert.equal(back.week, 6);
  assert.equal(back.intensity, 'aggressive');
});

test('junk in storage falls back to the defaults', () => {
  for (const junk of ['not json', '42', 'null', '[]', '{"volume":"abc","unit":"furlong","week":99,"intensity":"x","startPpm":-5}']) {
    const s = loadSettings(gh(), memoryStorage({ 'pggp:settings:v1': junk }));
    assert.equal(s.volume, 1, junk);
    assert.equal(s.unit, 'L', junk);
    assert.equal(s.week, 0, junk);
    assert.equal(s.intensity, 'light', junk);
    assert.equal(s.startPpm, 12, junk);
  }
});

test('unknown product ids are ignored and new products get their default', () => {
  const stored = JSON.stringify({ on: { 'general-hydroponics': { 'gone-product': true, 'floralicious-plus': true } } });
  const s = loadSettings(gh(), memoryStorage({ 'pggp:settings:v1': stored }));
  const on = s.on['general-hydroponics'];
  assert.ok(!('gone-product' in on));
  assert.equal(on['floralicious-plus'], true);
  assert.equal(on['armor-si'], true);
});

test('storage that throws (private mode) still loads and saves without crashing', () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const s = loadSettings(gh(), broken);
  assert.equal(s.volume, 1);
  assert.doesNotThrow(() => saveSettings(s, broken));
});

test('a non-number starting PPM in storage falls back to 12', () => {
  for (const v of [true, '300', null, [], {}]) {
    const s = loadSettings(gh(), memoryStorage({ 'pggp:settings:v1': JSON.stringify({ startPpm: v }) }));
    assert.equal(s.startPpm, 12, JSON.stringify(v));
  }
});

test('strength and bucket come back, and junk falls back to 100% and 3.5 gal', () => {
  const store = memoryStorage();
  const s = loadSettings(gh(), store);
  s.strength = 120; s.bucket = 20; s.bucketUnit = 'L';
  saveSettings(s, store);
  const back = loadSettings(gh(), store);
  assert.deepEqual([back.strength, back.bucket, back.bucketUnit], [120, 20, 'L']);
  for (const strength of [0, 40, 160, 105, '120', null]) {
    const junk = memoryStorage({ [KEY]: JSON.stringify({ strength, bucket: -1, bucketUnit: 'cups' }) });
    const j = loadSettings(gh(), junk);
    assert.deepEqual([j.strength, j.bucket, j.bucketUnit], [100, 3.5, 'gal'], String(strength));
  }
});

test('a line with only some schedules falls back to one it has', () => {
  const one = { ...gh(), id: 'one-tier', schedules: { medium: gh().schedules.medium } };
  assert.equal(loadSettings(one, memoryStorage()).intensity, 'medium');
  // A saved intensity from another line that this one lacks.
  const store = memoryStorage({ 'pggp:settings:v1': JSON.stringify({ intensity: 'aggressive' }) });
  assert.equal(loadSettings(one, store).intensity, 'medium');
});

test('medium and grow style: defaults, saved choices, and junk', () => {
  const s = loadSettings(gh(), memoryStorage());
  assert.equal(s.medium, 'rockwool');
  assert.equal(s.style, 'auto');
  const store = memoryStorage();
  saveSettings({ ...s, medium: 'coco', style: 'photo' }, store);
  const back = loadSettings(gh(), store);
  assert.equal(back.medium, 'coco');
  assert.equal(back.style, 'photo');
  const junk = memoryStorage({ [KEY]: JSON.stringify({ medium: 'moon-dust', style: 'sideways' }) });
  assert.equal(loadSettings(gh(), junk).medium, 'rockwool');
  assert.equal(loadSettings(gh(), junk).style, 'auto');
});

test('the last nutrient line used comes back, and junk gives none', () => {
  const store = memoryStorage();
  assert.equal(savedLineId(store), null);
  saveSettings({ ...loadSettings(gh(), store), lineId: 'canna-coco' }, store);
  assert.equal(savedLineId(store), 'canna-coco');
  assert.equal(savedLineId(memoryStorage({ [KEY]: 'not json' })), null);
  assert.equal(savedLineId(memoryStorage({ [KEY]: '{"lineId":7}' })), null);
});

test('Purpinator, now an extra, keeps the switch it had as a GH bottle', () => {
  const extras = { purpinator: { on: false } };
  const was = (v) => memoryStorage({ [KEY]: JSON.stringify({ on: { 'general-hydroponics': { purpinator: v } } }) });
  assert.equal(loadSettings(gh(), was(true), extras).extras.purpinator, true);
  assert.equal(loadSettings(gh(), was(false), extras).extras.purpinator, false);
  const both = JSON.stringify({ on: { 'general-hydroponics': { purpinator: true } }, extras: { purpinator: false } });
  assert.equal(loadSettings(gh(), memoryStorage({ [KEY]: both }), extras).extras.purpinator, false);
});

test('extras start at their defaults, are remembered, and are the same for every line', () => {
  const extras = { a: { on: false }, b: { on: true } };
  const store = memoryStorage();
  const s = loadSettings(gh(), store, extras);
  assert.deepEqual(s.extras, { a: false, b: true });
  s.extras.a = true;
  saveSettings(s, store);
  const other = { ...gh(), id: 'other' };
  assert.deepEqual(loadSettings(other, store, extras).extras, { a: true, b: true });
  assert.deepEqual(loadSettings(gh(), memoryStorage({ [KEY]: '{"extras":{"a":"yes","zz":true}}' }), extras).extras, { a: false, b: true });
});

test('meter scale: 500 by default, a saved choice comes back, junk falls back to 500', () => {
  assert.equal(loadSettings(gh(), memoryStorage()).ppmScale, '500');
  for (const v of ['700', 'ec']) {
    assert.equal(loadSettings(gh(), memoryStorage({ 'pggp:settings:v1': JSON.stringify({ ppmScale: v }) })).ppmScale, v);
  }
  for (const v of [700, 'EC', 'tds', null]) {
    assert.equal(loadSettings(gh(), memoryStorage({ 'pggp:settings:v1': JSON.stringify({ ppmScale: v }) })).ppmScale, '500', String(v));
  }
});

test('watering: drain to waste by default, remembered, and junk falls back', () => {
  const store = memoryStorage();
  const s = loadSettings(gh(), store);
  assert.equal(s.watering, 'drainToWaste');
  saveSettings({ ...s, watering: 'recirculating' }, store);
  assert.equal(loadSettings(gh(), store).watering, 'recirculating');
  assert.equal(loadSettings(gh(), memoryStorage({ [KEY]: JSON.stringify({ watering: 'sideways' }) })).watering, 'drainToWaste');
});
