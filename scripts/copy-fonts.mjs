// Copies the Latin Geist files from Fontsource into public/fonts/. They are
// served from a fixed URL under /wiki so the body font can be preloaded. Each
// name carries the package version, so the immutable cache never serves an
// old file after an update.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const FONTS = [
  // One variable file covers every weight the text and headings use.
  { pkg: '@fontsource-variable/geist', file: 'geist-latin-wght-normal.woff2' },
  { pkg: '@fontsource/geist-mono', file: 'geist-mono-latin-500-normal.woff2' },
];

export function fontFiles(modulesDir) {
  return FONTS.map(({ pkg, file }) => {
    const { version } = JSON.parse(readFileSync(join(modulesDir, pkg, 'package.json'), 'utf8'));
    return {
      source: join(modulesDir, pkg, 'files', file),
      name: file.replace(/\.woff2$/, `-${version}.woff2`),
    };
  });
}

export function copyFonts(modulesDir, outDir) {
  mkdirSync(outDir, { recursive: true });
  return fontFiles(modulesDir).map(({ source, name }) => {
    copyFileSync(source, join(outDir, name));
    return name;
  });
}

if (import.meta.main) {
  copyFonts('node_modules', join('public', 'fonts'));
}
