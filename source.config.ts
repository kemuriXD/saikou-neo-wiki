import { defineConfig } from 'fumadocs-mdx/config';
import { searchComponents } from './lib/search-text.ts';

export default defineConfig({
  mdxOptions: {
    remarkStructureOptions: {
      filterElement: (node) => Object.hasOwn(searchComponents, node.name ?? ''),
    },
  },
});
