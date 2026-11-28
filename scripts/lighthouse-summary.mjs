// Turns the Lighthouse CI results into a short Markdown table for the job
// summary: the median score of each category and the JavaScript the
// median run downloaded.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';

const CATEGORIES = [
  ['performance', 'Performance'],
  ['accessibility', 'Accessibility'],
  ['best-practices', 'Best practices'],
  ['seo', 'SEO'],
];

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function summarize(manifest, readReport) {
  const lines = ['## Lighthouse (mobile)', ''];
  const urls = [...new Set(manifest.map((run) => run.url))];
  for (const url of urls) {
    const runs = manifest.filter((run) => run.url === url);
    const path = new URL(url).pathname;
    lines.push(
      `### ${path} (${runs.length} runs)`,
      '',
      '| Category | Median score |',
      '| --- | --- |',
    );
    for (const [key, label] of CATEGORIES) {
      const scores = runs.map((run) => run.summary[key]).filter((s) => typeof s === 'number');
      if (scores.length) lines.push(`| ${label} | ${Math.round(median(scores) * 100)} |`);
    }
    const representative = runs.find((run) => run.isRepresentativeRun) ?? runs[0];
    const report = readReport(representative.jsonPath);
    const items = report.audits['resource-summary']?.details?.items ?? [];
    const script = items.find((item) => item.resourceType === 'script');
    if (script) {
      const kib = (script.transferSize / 1024).toFixed(1);
      lines.push('', `First-load JS: ${kib} KiB transferred in ${script.requestCount} files.`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

if (import.meta.main) {
  const dir = argv[2] ?? '.lighthouseci';
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  console.log(summarize(manifest, (path) => JSON.parse(readFileSync(path, 'utf8'))));
}
