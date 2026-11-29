import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { flattenSegments, segmentFolders } from './flatten-segments.mjs';

test('moves prefetch files to the dotted names the browser asks for', () => {
  const dir = mkdtempSync(join(tmpdir(), 'flatten-'));
  try {
    for (const page of ['', 'tv']) {
      mkdirSync(join(dir, page, '__next.$oc$slug'), { recursive: true });
      writeFileSync(join(dir, page, '__next.$oc$slug', '__PAGE__.txt'), page || 'home');
    }
    writeFileSync(join(dir, '__next._tree.txt'), 'tree');

    flattenSegments(dir);

    assert.equal(readFileSync(join(dir, '__next.$oc$slug.__PAGE__.txt'), 'utf8'), 'home');
    assert.equal(readFileSync(join(dir, 'tv', '__next.$oc$slug.__PAGE__.txt'), 'utf8'), 'tv');
    assert.equal(existsSync(join(dir, 'tv', '__next.$oc$slug')), false);
    assert.equal(readFileSync(join(dir, '__next._tree.txt'), 'utf8'), 'tree');
    assert.deepEqual(segmentFolders(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
