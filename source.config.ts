import { defineConfig, defineDocs } from 'fumadocs-mdx/config';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    // Keeps each page's Markdown for llms.txt and the page .md files.
    postprocess: { includeProcessedMarkdown: true },
  },
});

export default defineConfig();
