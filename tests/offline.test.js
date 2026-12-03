import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const site = (path) => new URL(`../site/${path}`, import.meta.url);
const files = JSON.parse(readFileSync(site('sw.js'), 'utf8').match(/const FILES = (\[[\s\S]*?\]);/)[1].replaceAll("'", '"').replace(/,\s*\]/, ']'));

// One missing file makes cache.addAll fail, and then offline mode silently never installs.
test('every file in the offline cache list exists', () => {
  for (const f of files) if (f !== './') assert.ok(existsSync(site(f)), `sw.js lists ${f}, which is not in site/`);
});

test('every local file the page loads is in the offline cache list', () => {
  const html = readFileSync(site('index.html'), 'utf8');
  const used = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
  for (const f of used) assert.ok(files.includes(f), `index.html loads ${f}, which sw.js doesn't cache`);
});
