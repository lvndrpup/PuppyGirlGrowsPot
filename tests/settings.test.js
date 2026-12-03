import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEY, loadSettings, saveSettings } from '../site/js/settings.js';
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
  const on = s.on['general-hydroponics'];
  assert.equal(on.purpinator, false);
  assert.equal(on['floralicious-plus'], false);
  assert.equal(Object.values(on).filter(Boolean).length, 8);
});

test('saved choices come back', () => {
  const store = memoryStorage();
  const s = loadSettings(gh(), store);
  s.on['general-hydroponics'].purpinator = true;
  s.volume = 5; s.unit = 'gal'; s.week = 6; s.intensity = 'aggressive';
  saveSettings(s, store);
  const back = loadSettings(gh(), store);
  assert.equal(back.on['general-hydroponics'].purpinator, true);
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
  const stored = JSON.stringify({ on: { 'general-hydroponics': { 'gone-product': true, purpinator: true } } });
  const s = loadSettings(gh(), memoryStorage({ 'pggp:settings:v1': stored }));
  const on = s.on['general-hydroponics'];
  assert.ok(!('gone-product' in on));
  assert.equal(on.purpinator, true);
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
