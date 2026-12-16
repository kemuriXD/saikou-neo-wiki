import { createFromSource } from 'fumadocs-core/search/server';
import { searchComponents } from '@/lib/search-text';
import { source } from '@/lib/source';

export const revalidate = false;
export const { staticGET: GET } = createFromSource(source, {
  // Pages are read with the search version of each component, so results show text, not tags.
  buildIndex: async ({ slugs, url }) => {
    const page = source.getPage(slugs, { props: { components: searchComponents } });
    if (!page) throw new Error(`No page at ${url}`);
    const { title, description } = page.data;
    return { id: url, url, title, description, structuredData: await page.data.structuredData() };
  },
});
