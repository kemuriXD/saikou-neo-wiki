import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FONTS, copyFonts, fontFiles } from './copy-fonts.mjs';

function fakeModules(dir, version) {
  for (const font of FONTS) {
    const pkg = join(dir, font.pkg);
    mkdirSync(join(pkg, 'files'), { recursive: true });
    writeFileSync(join(pkg, 'package.json'), JSON.stringify({ version }));
    writeFileSync(join(pkg, 'files', font.file), 'font');
  }
}

function withDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'copy-fonts-'));
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('names each copy after its file and package version', () => {
  withDir((dir) => {
    fakeModules(dir, '9.8.7');
    const names = fontFiles(dir).map((font) => font.name);
    assert.deepEqual(names, [
      'geist-latin-wght-normal-9.8.7.woff2',
      'geist-mono-latin-500-normal-9.8.7.woff2',
    ]);
  });
});

test('copies every font into the fonts folder', () => {
  withDir((dir) => {
    fakeModules(dir, '1.0.0');
    const out = join(dir, 'out');
    const copied = copyFonts(dir, out);
    assert.equal(copied.length, FONTS.length);
    for (const name of copied) assert.ok(existsSync(join(out, name)), name);
  });
});

test('fails when a font package is missing', () => {
  withDir((dir) => {
    assert.throws(() => copyFonts(dir, join(dir, 'out')));
  });
});

test('the stylesheet and preload use the installed font names', () => {
  const css = readFileSync('app/global.css', 'utf8');
  const layout = readFileSync('app/layout.tsx', 'utf8');
  const [body, mono] = fontFiles('node_modules').map((font) => `/wiki/fonts/${font.name}`);
  assert.ok(css.includes(body), `global.css does not load ${body}`);
  assert.ok(css.includes(mono), `global.css does not load ${mono}`);
  assert.ok(layout.includes(body), `layout.tsx does not preload ${body}`);
  assert.ok(!layout.includes(mono), 'layout.tsx should not preload the mono font');
});
