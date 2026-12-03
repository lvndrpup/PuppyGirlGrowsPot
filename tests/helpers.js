import { readFileSync, readdirSync } from 'node:fs';

export const readJson = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
export const lineFiles = () => readdirSync(new URL('../site/data/lines/', import.meta.url)).filter((f) => f.endsWith('.json'));
export const gh = () => readJson('site/data/lines/general-hydroponics.json');

// A Storage stand-in: just getItem / setItem, like localStorage.
export const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
};
