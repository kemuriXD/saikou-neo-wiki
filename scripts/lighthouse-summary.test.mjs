import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './lighthouse-summary.mjs';

const report = {
  audits: {
    'resource-summary': {
      details: { items: [{ resourceType: 'script', requestCount: 4, transferSize: 2048 }] },
    },
  },
};

function run(performance, representative = false) {
  return {
    url: 'http://localhost:1234/wiki',
    isRepresentativeRun: representative,
    jsonPath: representative ? 'median.json' : 'other.json',
    summary: { performance, accessibility: 1, 'best-practices': 0.96, seo: 1 },
  };
}

test('reports the median score of each category', () => {
  const text = summarize([run(0.8), run(0.99, true), run(0.95)], () => report);
  assert.match(text, /\| Performance \| 95 \|/);
  assert.match(text, /\| Accessibility \| 100 \|/);
  assert.match(text, /### \/wiki \(3 runs\)/);
});

test('reports the JavaScript of the representative run', () => {
  const read = [];
  const text = summarize([run(0.9), run(0.95, true)], (path) => {
    read.push(path);
    return report;
  });
  assert.deepEqual(read, ['median.json']);
  assert.match(text, /First-load JS: 2\.0 KiB transferred in 4 files\./);
});
