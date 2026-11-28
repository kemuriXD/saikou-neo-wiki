import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { FONT_FILES, copyFonts } from './copy-fonts.mjs';

test('copies every Geist file into the fonts folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'copy-fonts-'));
  try {
    for (const source of FONT_FILES) {
      const file = join(dir, 'node_modules', source);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, 'font');
    }
    const out = join(dir, 'public', 'fonts');
    const copied = copyFonts(join(dir, 'node_modules'), out);
    assert.equal(copied.length, FONT_FILES.length);
    for (const name of copied) assert.ok(existsSync(join(out, name)), name);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('fails when a font file is missing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'copy-fonts-'));
  try {
    assert.throws(() => copyFonts(join(dir, 'node_modules'), join(dir, 'out')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
