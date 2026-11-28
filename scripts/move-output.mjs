// Next exports to out/. The Worker serves the site under /wiki, so the files
// move to dist/wiki/ to match the URLs. The Worker reads _headers from the
// root of dist/, outside /wiki, so it is copied there.
import { copyFileSync, mkdirSync, renameSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
renameSync('out', 'dist/wiki');
copyFileSync('_headers', 'dist/_headers');
