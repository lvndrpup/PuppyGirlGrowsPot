// Visitor settings, kept only in this browser.
import { cleanVolume, PPM_SCALES } from './calc.js';

export const KEY = 'pggp:settings:v1';
const INTENSITIES = ['light', 'medium', 'aggressive'];
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Settings for `line`, from storage where valid, defaults everywhere else. Never throws. */
export function loadSettings(line, storage, extras = {}) {
  let saved = {};
  try {
    const parsed = JSON.parse(storage.getItem(KEY));
    if (isObject(parsed)) saved = parsed;
  } catch { /* unreadable or blocked storage: defaults */ }

  const savedOn = isObject(saved.on) && isObject(saved.on[line.id]) ? saved.on[line.id] : {};
  const on = {};
  for (const [id, p] of Object.entries(line.products)) {
    on[id] = typeof savedOn[id] === 'boolean' ? savedOn[id] : p.on;
  }
  // Extras are shared by every line, so a switch stays put when the line changes.
  const savedExtras = isObject(saved.extras) ? saved.extras : {};
  const extrasOn = {};
  for (const [id, x] of Object.entries(extras)) {
    // A bottle that moved from a line to the extras keeps the switch it had there.
    const asProduct = isObject(saved.on) ? Object.values(saved.on).find((o) => isObject(o) && typeof o[id] === 'boolean')?.[id] : undefined;
    extrasOn[id] = typeof savedExtras[id] === 'boolean' ? savedExtras[id] : asProduct ?? x.on;
  }
  const week = Number(saved.week);
  const strength = saved.strength;

  return {
    lineId: line.id,
    // Not every line publishes all three schedules: fall back to the first one it has.
    intensity: INTENSITIES.includes(saved.intensity) && line.schedules[saved.intensity]
      ? saved.intensity : INTENSITIES.find((i) => line.schedules[i]),
    week: Number.isInteger(week) && week >= 0 && week < line.weeks.length ? week : 0,
    volume: cleanVolume(saved.volume),
    unit: saved.unit === 'gal' ? 'gal' : 'L',
    startPpm: typeof saved.startPpm === 'number' && Number.isFinite(saved.startPpm) && saved.startPpm >= 0 ? saved.startPpm : 12,
    tapAdjust: saved.tapAdjust === true,
    // The meter's scale; startPpm stays on the 500 scale whichever is picked.
    ppmScale: PPM_SCALES.includes(saved.ppmScale) ? saved.ppmScale : '500',
    medium: line.media.includes(saved.medium) ? saved.medium : line.media[0],
    style: saved.style === 'photo' ? 'photo' : 'auto',
    // How the solution is used; a medium like DWC that's always recirculating overrides it on the page.
    watering: saved.watering === 'recirculating' ? 'recirculating' : 'drainToWaste',
    // Strength nudge: 50-150% in steps of 10.
    strength: Number.isInteger(strength) && strength >= 50 && strength <= 150 && strength % 10 === 0 ? strength : 100,
    bucket: cleanVolume(saved.bucket, 3.5),
    bucketUnit: saved.bucketUnit === 'L' ? 'L' : 'gal',
    // Keep other lines' choices so switching lines later doesn't lose them.
    on: { ...(isObject(saved.on) ? saved.on : {}), [line.id]: on },
    extras: extrasOn,
  };
}

/** The nutrient line the visitor last used, or null. Never throws. */
export function savedLineId(storage) {
  try {
    const id = JSON.parse(storage.getItem(KEY))?.lineId;
    return typeof id === 'string' ? id : null;
  } catch { return null; }
}

/** Saves settings; a full or blocked storage is ignored rather than breaking the page. */
export function saveSettings(settings, storage) {
  try {
    storage.setItem(KEY, JSON.stringify(settings));
  } catch { /* private mode or full: the page still works, it just won't remember */ }
}
