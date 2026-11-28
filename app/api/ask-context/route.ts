import { source } from '@/lib/source';

// The page text the chat answers from, built as a static file. The Worker reads it
// from the site's own files, so answers can only come from these pages.
export const revalidate = false;

export async function GET() {
  const pages = await Promise.all(
    source.getPages().map(async (page) => ({
      url: page.url,
      title: page.data.title,
      description: page.data.description ?? '',
      text: await page.data.getText('processed'),
    })),
  );
  return Response.json(pages);
}
