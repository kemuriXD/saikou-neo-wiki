import { test } from 'node:test';
import assert from 'node:assert/strict';
import { basePath, withBase } from './base-path.mjs';

test('adds the base path to root paths', () => {
  assert.equal(withBase('/brand/logo.svg'), `${basePath}/brand/logo.svg`);
  assert.equal(withBase('/'), basePath);
});

test('leaves paths that already have it alone', () => {
  assert.equal(withBase('/wiki/x'), '/wiki/x');
  assert.equal(withBase('/wiki'), '/wiki');
});

test('adds it to paths that only start like it', () => {
  assert.equal(withBase('/wikifoo'), '/wiki/wikifoo');
});

test('leaves external, protocol-relative and relative URLs alone', () => {
  assert.equal(withBase('https://example.com/a.png'), 'https://example.com/a.png');
  assert.equal(withBase('//cdn.example.com/a.png'), '//cdn.example.com/a.png');
  assert.equal(withBase('a.png'), 'a.png');
  assert.equal(withBase('#top'), '#top');
});
