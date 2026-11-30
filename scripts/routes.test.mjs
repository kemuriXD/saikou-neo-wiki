import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basePath } from '../lib/base-path.mjs';

// wrangler.jsonc only has comments on lines of their own.
const config = JSON.parse(
  readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''),
);

test('the Worker takes saikou.tv/wiki and the pages under it', () => {
  assert.deepEqual(config.routes, [
    { pattern: `saikou.tv${basePath}`, zone_name: 'saikou.tv' },
    { pattern: `saikou.tv${basePath}/*`, zone_name: 'saikou.tv' },
  ]);
});

test('no route reaches the rest of saikou.tv', () => {
  // A pattern like saikou.tv/wiki* would also take /wikifoo from the main site.
  for (const { pattern } of config.routes) {
    assert.ok(pattern === `saikou.tv${basePath}` || pattern.endsWith(`${basePath}/*`), pattern);
  }
});
