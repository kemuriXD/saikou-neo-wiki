import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkOutput } from './check-output.mjs';

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'check-output-'));
  for (const [path, body] of Object.entries(files)) {
    const file = join(dir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
  }
  return dir;
}

function withFixture(files, fn) {
  const dir = fixture(files);
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const search = { 'wiki/api/search': '{}' };

test('passes when every root link stays under /wiki', () => {
  withFixture({ ...search, 'wiki/index.html': '<a href="/wiki/x">x</a>' }, (dir) => {
    assert.deepEqual(checkOutput(dir), []);
  });
});

test('flags a root link outside /wiki', () => {
  withFixture({ ...search, 'wiki/index.html': '<a href="/get-started">go</a>' }, (dir) => {
    const problems = checkOutput(dir);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /wiki[\\/]index\.html/);
    assert.match(problems[0], /\/get-started/);
  });
});

test('flags a src outside /wiki', () => {
  withFixture({ ...search, 'wiki/index.html': '<script src="/_next/a.js"></script>' }, (dir) => {
    assert.equal(checkOutput(dir).length, 1);
  });
});

test('reports a missing search index', () => {
  withFixture({ 'wiki/index.html': '<p>hi</p>' }, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing search index: wiki/api/search']);
  });
});

test('reports a missing home page', () => {
  withFixture(search, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing home page: wiki/index.html']);
  });
});

test('allows external, fragment and /wiki links', () => {
  withFixture(
    {
      ...search,
      'wiki/index.html':
        '<a href="https://example.com/">e</a><a href="#a">f</a><a href="/wiki">w</a>' +
        '<a href="//cdn.example.com/x">p</a>',
    },
    (dir) => {
      assert.deepEqual(checkOutput(dir), []);
    },
  );
});

test('does not treat /wikifoo as inside /wiki', () => {
  withFixture({ ...search, 'wiki/index.html': '<a href="/wikifoo">x</a>' }, (dir) => {
    assert.equal(checkOutput(dir).length, 1);
  });
});
