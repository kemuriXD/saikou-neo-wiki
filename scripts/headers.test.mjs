import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basePath } from '../lib/base-path.mjs';

// Reads _headers the way the Worker does: a path line, then indented "Name: value"
// lines. A * in the path matches anything.
const rules = [];
for (const line of readFileSync(new URL('../_headers', import.meta.url), 'utf8').split('\n')) {
  if (!line.trim() || line.trimStart().startsWith('#')) continue;
  if (!/^\s/.test(line)) {
    rules.push({ path: line.trim(), headers: {} });
    continue;
  }
  const [name, ...value] = line.trim().split(':');
  rules.at(-1).headers[name.toLowerCase()] = value.join(':').trim();
}

function headersFor(path) {
  const matches = (rule) =>
    new RegExp(`^${rule.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`).test(
      path,
    );
  return Object.assign({}, ...rules.filter(matches).map((rule) => rule.headers));
}

const security = [
  'x-content-type-options',
  'referrer-policy',
  'content-security-policy',
  'x-frame-options',
  'permissions-policy',
];

for (const path of [basePath, `${basePath}/get-started`]) {
  test(`${path} gets the security headers`, () => {
    const headers = headersFor(path);
    for (const name of security) assert.ok(headers[name], `${path} is missing ${name}`);
  });
}
