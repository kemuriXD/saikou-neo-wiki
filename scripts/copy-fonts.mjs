// Copies the Latin Geist files from Fontsource into public/fonts/. They are
// served from a fixed URL under /wiki so the body weight can be preloaded.
import { copyFileSync, mkdirSync } from 'node:fs';
import { basename, join } from 'node:path';

export const FONT_FILES = [
  '@fontsource/geist/files/geist-latin-400-normal.woff2',
  '@fontsource/geist/files/geist-latin-500-normal.woff2',
  '@fontsource/geist/files/geist-latin-600-normal.woff2',
  '@fontsource/geist/files/geist-latin-700-normal.woff2',
  '@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2',
];

export function copyFonts(modulesDir, outDir) {
  mkdirSync(outDir, { recursive: true });
  return FONT_FILES.map((source) => {
    const name = basename(source);
    copyFileSync(join(modulesDir, source), join(outDir, name));
    return name;
  });
}

if (import.meta.main) {
  copyFonts('node_modules', join('public', 'fonts'));
}
