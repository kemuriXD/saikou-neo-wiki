// Next exports to out/. The Worker serves the site under /wiki, so the files
// move to dist/wiki/ to match the URLs.
import { mkdirSync, renameSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
renameSync('out', 'dist/wiki');
