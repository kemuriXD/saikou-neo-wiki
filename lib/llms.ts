import { llms } from 'fumadocs-core/source/llms';
import { source } from '@/lib/source';
import { withBase } from '@/lib/base-path.mjs';

// The text files for readers: /llms.txt lists the pages, /llms-full.txt holds
// all of them, and each page has its Markdown at <page>.md (/index.md for the
// home page). Links get the base path, which the source URLs don't have.
export const textFiles = llms(source, {
  renderUrl: (item) => withBase(item.url),
  renderPage: async (page) => {
    const { title, description } = page.data;
    const intro = description ? `\n\n> ${description}` : '';
    return `# ${title}${intro}\n\n${await page.data.getText('processed')}`;
  },
});

// The address of a page's Markdown, without the base path. Fumadocs adds it on fetch.
export function markdownUrl(url: string) {
  return url === '/' ? '/index.md' : `${url}.md`;
}
