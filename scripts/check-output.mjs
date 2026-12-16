// Checks the static build before it ships. The site is served under /wiki,
// so any root link outside it would break, and search needs its index file,
// with plain text in it.
// The Markdown copies of the pages are built under /wiki/md and moved up.
// The chat reads the page text file. The _headers file gives these
// extensionless files a JSON type.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { argv, exit } from 'node:process';
import { basePath as BASE } from '../lib/base-path.mjs';
import { fontFiles } from './copy-fonts.mjs';
import { segmentFolders } from './flatten-segments.mjs';

const REQUIRED = [
  ['home page', 'wiki/index.html'],
  ['404 page', 'wiki/404.html'],
  ['search index', 'wiki/api/search'],
  ['Ask AI page text', 'wiki/api/ask-context'],
  ['headers file', '_headers'],
  ['redirects file', '_redirects'],
  ['page index', 'wiki/llms.txt'],
  ['full text', 'wiki/llms-full.txt'],
  ['home page Markdown', 'wiki/index.md'],
  // Copied by prebuild. Without them every page would request missing fonts.
  ...fontFiles('node_modules').map((font) => ['font file', `wiki/fonts/${font.name}`]),
];
// Only quoted href and src values are checked, not srcset or CSS url(). Next's
// output doesn't put root links there today. Widen this if that changes.
const ATTR = /\s(?:href|src)\s*=\s*["']([^"']*)["']/g;

function htmlFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join(entry.parentPath, entry.name));
}

// The search index entries that still hold a component's tag. Code can hold
// types such as List<Server>, so it's left out.
function searchProblems(file, path) {
  const index = JSON.parse(readFileSync(file, 'utf8'));
  const entries = Object.values(index.docs?.docs ?? {});
  if (!entries.length) return [`no entries in the search index: ${path}`];
  return entries
    .filter(({ content }) => /<\/?[A-Z]/.test(content.replace(/(`+).*?\1/gs, '')))
    .map(({ url, content }) => `component markup in search: ${url}: ${content.slice(0, 80)}`);
}

function outsideBase(url) {
  if (!url.startsWith('/') || url.startsWith('//')) return false;
  return !(url === BASE || [`${BASE}/`, `${BASE}?`, `${BASE}#`].some((p) => url.startsWith(p)));
}

export function checkOutput(dir) {
  if (!existsSync(dir)) return [`missing output folder: ${dir}`];
  const problems = [];
  for (const [label, path] of REQUIRED) {
    if (!existsSync(join(dir, path))) problems.push(`missing ${label}: ${path}`);
  }
  const search = 'wiki/api/search';
  if (existsSync(join(dir, search))) problems.push(...searchProblems(join(dir, search), search));
  const wiki = join(dir, 'wiki');
  if (existsSync(wiki)) {
    for (const name of readdirSync(wiki).sort()) {
      if (name.startsWith('_not-found') || name === 'md') {
        problems.push(`leftover output: wiki/${name}`);
      }
    }
  }
  if (existsSync(wiki)) {
    for (const folder of segmentFolders(wiki)) {
      problems.push(`prefetch folder not flattened: ${relative(dir, folder)}`);
    }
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

if (import.meta.main) {
  const problems = checkOutput(argv[2] ?? 'dist');
  for (const problem of problems) console.error(problem);
  exit(problems.length ? 1 : 0);
}
