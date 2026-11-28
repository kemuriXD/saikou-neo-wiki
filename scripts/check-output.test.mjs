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

const fonts = Object.fromEntries(
  [
    'geist-latin-400-normal',
    'geist-latin-500-normal',
    'geist-latin-600-normal',
    'geist-latin-700-normal',
    'geist-mono-latin-500-normal',
  ].map((name) => [`wiki/fonts/${name}.woff2`, 'font']),
);
const required = {
  _headers: '',
  'wiki/api/search': '{}',
  'wiki/404.html': '<p>Not found</p>',
  ...fonts,
};

test('passes when every root link stays under /wiki', () => {
  withFixture({ ...required, 'wiki/index.html': '<a href="/wiki/x">x</a>' }, (dir) => {
    assert.deepEqual(checkOutput(dir), []);
  });
});

test('flags a root link outside /wiki', () => {
  withFixture({ ...required, 'wiki/index.html': '<a href="/get-started">go</a>' }, (dir) => {
    const problems = checkOutput(dir);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /wiki[\\/]index\.html/);
    assert.match(problems[0], /\/get-started/);
  });
});

test('flags a src outside /wiki', () => {
  withFixture({ ...required, 'wiki/index.html': '<script src="/_next/a.js"></script>' }, (dir) => {
    assert.equal(checkOutput(dir).length, 1);
  });
});

test('reports a missing search index', () => {
  withFixture(
    { _headers: '', ...fonts, 'wiki/index.html': '<p>hi</p>', 'wiki/404.html': '' },
    (dir) => {
      assert.deepEqual(checkOutput(dir), ['missing search index: wiki/api/search']);
    },
  );
});

test('reports a missing home page', () => {
  withFixture(required, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing home page: wiki/index.html']);
  });
});

test('allows external, fragment and /wiki links', () => {
  withFixture(
    {
      ...required,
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
  withFixture({ ...required, 'wiki/index.html': '<a href="/wikifoo">x</a>' }, (dir) => {
    assert.equal(checkOutput(dir).length, 1);
  });
});

test('reports a missing 404 page', () => {
  withFixture({ _headers: '', ...fonts, 'wiki/index.html': '', 'wiki/api/search': '{}' }, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing 404 page: wiki/404.html']);
  });
});

test('reports a missing headers file', () => {
  const files = { ...fonts, 'wiki/index.html': '', 'wiki/api/search': '{}', 'wiki/404.html': '' };
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing headers file: _headers']);
  });
});

test('flags leftover _not-found output', () => {
  withFixture(
    { ...required, 'wiki/index.html': '', 'wiki/_not-found.html': '', 'wiki/_not-found/x.txt': '' },
    (dir) => {
      assert.deepEqual(checkOutput(dir), [
        'leftover output: wiki/_not-found',
        'leftover output: wiki/_not-found.html',
      ]);
    },
  );
});

test('reports a missing output folder without throwing', () => {
  const dir = join(tmpdir(), 'check-output-does-not-exist');
  assert.deepEqual(checkOutput(dir), [`missing output folder: ${dir}`]);
});

test('reports a missing font file', () => {
  const files = { ...required, 'wiki/index.html': '<p>hi</p>' };
  delete files['wiki/fonts/geist-latin-700-normal.woff2'];
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), [
      'missing font file: wiki/fonts/geist-latin-700-normal.woff2',
    ]);
  });
});
