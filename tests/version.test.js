import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const changelog = read('CHANGELOG.md');
const released = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] - \d{4}-\d{2}-\d{2}$/gm)].map((m) => m[1]);

test('CHANGELOG keeps an Unreleased section above dated MAJOR.MINOR.PATCH releases, newest first', () => {
  assert.ok(released.length > 0, 'at least one release');
  assert.ok(changelog.indexOf('## [Unreleased]') < changelog.indexOf(`## [${released[0]}]`), 'Unreleased goes first');
  assert.match(changelog, new RegExp(`^\\[Unreleased\\]: https://\\S+/compare/v${released[0].replaceAll('.', '\\.')}\\.\\.\\.HEAD$`, 'm'), 'Unreleased link compares from the newest tag');
  const num = (v) => v.split('.').map(Number);
  for (let i = 1; i < released.length; i++) {
    const [a, b] = [num(released[i - 1]), num(released[i])];
    assert.ok((a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) > 0, `${released[i - 1]} must be newer than ${released[i]}`);
  }
  for (const v of released) assert.match(changelog, new RegExp(`^\\[${v.replaceAll('.', '\\.')}\\]: https://`, 'm'), `link for ${v}`);
});

test('the service worker and the footer show the newest release', () => {
  assert.equal(read('site/sw.js').match(/const VERSION = '([^']+)'/)?.[1], released[0]);
  assert.equal(read('site/index.html').match(/id="version">v([^<]+)</)?.[1], released[0]);
});
