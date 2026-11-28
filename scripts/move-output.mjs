// Next exports to out/. The Worker serves the site under /wiki, so the files
// move to dist/wiki/ to match the URLs. The Worker reads _headers from the
// root of dist/, outside /wiki, so it is copied there. Next's _not-found
// files would be a second copy of 404.html at /wiki/_not-found, so they go.
import { copyFileSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
renameSync('out', 'dist/wiki');
for (const name of readdirSync('dist/wiki')) {
  if (name.startsWith('_not-found')) rmSync(`dist/wiki/${name}`, { recursive: true });
}
copyFileSync('_headers', 'dist/_headers');
