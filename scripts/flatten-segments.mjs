// Next's static export writes each page's prefetch data as a folder, such as
// tv/__next.$oc$slug/__PAGE__.txt. The browser asks for one file with dots
// instead, tv/__next.$oc$slug.__PAGE__.txt, so without this every link
// prefetch is a 404. This moves each file in such a folder up beside it.
import { readdirSync, renameSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';

export function segmentFolders(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('__next.'))
    .map((entry) => join(entry.parentPath, entry.name));
}

export function flattenSegments(dir) {
  // Deepest first, so a folder inside another is flattened before its parent.
  const folders = segmentFolders(dir).sort((a, b) => b.length - a.length);
  for (const folder of folders) {
    for (const name of readdirSync(folder)) {
      renameSync(join(folder, name), `${folder}.${name}`);
    }
    rmdirSync(folder);
  }
}
