// The layout copies the Fumadocs docs grid to add a footer row. This fails
// when a Fumadocs update changes the grid, so the copy gets updated too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FOOTER_ROW = '\n"sidebar sidebar footer footer ."';

function templateFrom(file, pattern) {
  const match = readFileSync(file, 'utf8').match(pattern);
  assert.ok(match, `no grid template found in ${file}`);
  return match[1].replace(/\r\n/g, '\n');
}

test('the layout grid is the Fumadocs grid plus a footer row', () => {
  const fumadocs = templateFrom(
    'node_modules/fumadocs-ui/dist/layouts/docs/slots/container.js',
    /gridTemplate: `([^`]+)`/,
  );
  const layout = templateFrom('app/layout.tsx', /const gridTemplate = `([^`]+)`/);

  assert.ok(layout.includes(FOOTER_ROW), 'the layout grid has no footer row');
  assert.equal(layout.replace(FOOTER_ROW, ''), fumadocs);
});
