// Checks the static build before it ships. The site is served under /wiki,
// so any root link outside it would break, and search needs its index file.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { argv, exit } from 'node:process';
import { fileURLToPath } from 'node:url';

const BASE = '/wiki';
const ATTR = /\s(?:href|src)\s*=\s*["']([^"']*)["']/g;

function htmlFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join(entry.parentPath, entry.name));
}

function outsideBase(url) {
  if (!url.startsWith('/') || url.startsWith('//')) return false;
  return !(url === BASE || /^\/wiki[/?#]/.test(url));
}

export function checkOutput(dir) {
  const problems = [];
  if (!existsSync(join(dir, 'wiki/index.html'))) {
    problems.push('missing home page: wiki/index.html');
  }
  if (!existsSync(join(dir, 'wiki/api/search'))) {
    problems.push('missing search index: wiki/api/search');
  }
  for (const file of htmlFiles(dir)) {
    const html = readFileSync(file, 'utf8');
    for (const [, url] of html.matchAll(ATTR)) {
      if (outsideBase(url)) {
        problems.push(`${relative(dir, file)}: link outside ${BASE}: ${url}`);
      }
    }
  }
  return problems;
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkOutput(argv[2] ?? 'dist');
  for (const problem of problems) console.error(problem);
  exit(problems.length ? 1 : 0);
}
