import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FONTS, copyFonts, fontCss, fontFiles, fontModule } from './copy-fonts.mjs';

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

test('the generated stylesheet loads every copied file', () => {
  const files = [
    { name: 'geist-latin-wght-normal-1.2.3.woff2' },
    { name: 'geist-mono-latin-500-normal-1.2.3.woff2' },
  ];
  const css = fontCss(files);
  assert.match(css, /font-family: 'Geist';[\s\S]*font-weight: 100 900;/);
  assert.match(css, /url\('\/wiki\/fonts\/geist-latin-wght-normal-1\.2\.3\.woff2'\)/);
  assert.match(css, /font-family: 'Geist Mono';[\s\S]*font-weight: 500;/);
  assert.match(css, /url\('\/wiki\/fonts\/geist-mono-latin-500-normal-1\.2\.3\.woff2'\)/);
  assert.equal(css.match(/font-display: swap/g).length, 2);
});

test('the generated module exports the Geist URL for the preload', () => {
  const ts = fontModule([{ name: 'geist-latin-wght-normal-1.2.3.woff2' }, { name: 'mono.woff2' }]);
  assert.match(
    ts,
    /export const geistFontUrl = '\/wiki\/fonts\/geist-latin-wght-normal-1\.2\.3\.woff2';/,
  );
  assert.doesNotMatch(ts, /mono/);
});

test('copying writes the generated files next to the app', () => {
  withDir((dir) => {
    fakeModules(dir, '4.5.6');
    const css = join(dir, 'fonts.generated.css');
    const ts = join(dir, 'fonts.generated.ts');
    copyFonts(dir, join(dir, 'out'), { css, ts });
    assert.match(readFileSync(css, 'utf8'), /geist-latin-wght-normal-4\.5\.6\.woff2/);
    assert.match(readFileSync(ts, 'utf8'), /geist-latin-wght-normal-4\.5\.6\.woff2/);
  });
});

test('the stylesheet and layout use the generated font files', () => {
  const css = readFileSync('app/global.css', 'utf8');
  const layout = readFileSync('app/layout.tsx', 'utf8');
  assert.match(css, /@import '\.\/fonts\.generated\.css';/);
  assert.match(layout, /from '@\/lib\/fonts\.generated'/);
  assert.match(layout, /preload\(geistFontUrl,/);
  for (const source of [css, layout]) assert.doesNotMatch(source, /\/wiki\/fonts\//);
});
