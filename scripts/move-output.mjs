// Next exports to out/. The Worker serves the site under /wiki, so the files
// move to dist/wiki/ to match the URLs. The Worker reads _headers and _redirects from the
// root of dist/, outside /wiki, so they are copied there. Next's _not-found
// files would be a second copy of 404.html at /wiki/_not-found, so they go.
// The text files (llms.txt and each page's .md) are built under /wiki/md
// because Next can't put them beside the pages, so they move up to /wiki.
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { flattenSegments } from './flatten-segments.mjs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
renameSync('out', 'dist/wiki');
for (const name of readdirSync('dist/wiki')) {
  if (name.startsWith('_not-found')) rmSync(`dist/wiki/${name}`, { recursive: true });
}
for (const entry of readdirSync('dist/wiki/md', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const from = join(entry.parentPath, entry.name);
  const to = join('dist/wiki', relative('dist/wiki/md', from));
  // Never let a text file replace a page file.
  if (existsSync(to)) throw new Error(`move-output: ${to} already exists`);
  mkdirSync(dirname(to), { recursive: true });
  renameSync(from, to);
}
rmSync('dist/wiki/md', { recursive: true });
flattenSegments('dist/wiki');
copyFileSync('_headers', 'dist/_headers');
copyFileSync('_redirects', 'dist/_redirects');
