import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkOutput } from './check-output.mjs';
import { fontFiles } from './copy-fonts.mjs';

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
  fontFiles('node_modules').map((font) => [`wiki/fonts/${font.name}`, 'font']),
);
const missingFont = Object.keys(fonts)[0];
const markdown = {
  'wiki/llms.txt': '# Index',
  'wiki/llms-full.txt': '# Pages',
  'wiki/index.md': '# Home',
};
const searchIndex = (...contents) =>
  JSON.stringify({
    docs: { docs: Object.fromEntries(contents.map((content, i) => [i, { url: '/x', content }])) },
  });
const required = {
  _headers: '',
  _redirects: '',
  ...markdown,
  'wiki/api/search': searchIndex('Welcome'),
  'wiki/api/ask-context': '[]',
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
    {
      _headers: '',
      _redirects: '',
      ...fonts,
      ...markdown,
      'wiki/index.html': '<p>hi</p>',
      'wiki/404.html': '',
      'wiki/api/ask-context': '[]',
    },
    (dir) => {
      assert.deepEqual(checkOutput(dir), ['missing search index: wiki/api/search']);
    },
  );
});

test('reports a missing Ask AI page text file', () => {
  const files = { ...required, 'wiki/index.html': '' };
  delete files['wiki/api/ask-context'];
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing Ask AI page text: wiki/api/ask-context']);
  });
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
  withFixture(
    {
      _headers: '',
      _redirects: '',
      ...fonts,
      ...markdown,
      'wiki/index.html': '',
      'wiki/api/search': searchIndex('Welcome'),
      'wiki/api/ask-context': '[]',
    },
    (dir) => {
      assert.deepEqual(checkOutput(dir), ['missing 404 page: wiki/404.html']);
    },
  );
});

test('reports a missing headers file', () => {
  const files = {
    ...fonts,
    ...markdown,
    'wiki/index.html': '',
    'wiki/api/search': searchIndex('Welcome'),
    'wiki/api/ask-context': '[]',
    'wiki/404.html': '',
    _redirects: '',
  };
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing headers file: _headers']);
  });
});

test('reports a missing redirects file', () => {
  const { _redirects, ...files } = { ...required, 'wiki/index.html': '' };
  void _redirects;
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), ['missing redirects file: _redirects']);
  });
});

test('flags prefetch folders the browser would miss', () => {
  withFixture(
    { ...required, 'wiki/index.html': '', 'wiki/tv/__next.$oc$slug/__PAGE__.txt': '' },
    (dir) => {
      assert.deepEqual(checkOutput(dir), [
        `prefetch folder not flattened: ${join('wiki', 'tv', '__next.$oc$slug')}`,
      ]);
    },
  );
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
  delete files[missingFont];
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), [`missing font file: ${missingFont}`]);
  });
});

test('reports missing Markdown files', () => {
  const files = { ...required, 'wiki/index.html': '<p>hi</p>' };
  for (const path of Object.keys(markdown)) delete files[path];
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), [
      'missing page index: wiki/llms.txt',
      'missing full text: wiki/llms-full.txt',
      'missing home page Markdown: wiki/index.md',
    ]);
  });
});

test('flags a Markdown folder that was not moved up', () => {
  withFixture({ ...required, 'wiki/index.html': '', 'wiki/md/index.md': '' }, (dir) => {
    assert.deepEqual(checkOutput(dir), ['leftover output: wiki/md']);
  });
});

test('flags component markup in the search index', () => {
  const search = searchIndex('Open <SettingPath path="Settings" />.', '<Step>Pick one.</Step>');
  const files = { ...required, 'wiki/index.html': '', 'wiki/api/search': search };
  withFixture(files, (dir) => {
    const problems = checkOutput(dir);
    assert.equal(problems.length, 2);
    assert.match(problems[0], /component markup in search: \/x: Open <SettingPath/);
  });
});

test('allows types and tags in code in the search index', () => {
  const search = searchIndex('Return a `List<Server>` from the `<Application>` class.');
  const files = { ...required, 'wiki/index.html': '', 'wiki/api/search': search };
  withFixture(files, (dir) => assert.deepEqual(checkOutput(dir), []));
});

test('flags a search index with no entries', () => {
  const files = { ...required, 'wiki/index.html': '', 'wiki/api/search': '{}' };
  withFixture(files, (dir) => {
    assert.deepEqual(checkOutput(dir), ['no entries in the search index: wiki/api/search']);
  });
});
