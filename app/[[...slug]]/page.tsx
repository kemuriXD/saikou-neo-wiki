import { DocsBody, DocsDescription, DocsTitle } from 'fumadocs-ui/layouts/spacious/page';
import { DocsPage } from '@/components/docs-page';
import { PageActions } from '@/components/page-actions';
import { markdownUrl } from '@/lib/llms';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { source } from '@/lib/source';
import { getMDXComponents } from '@/mdx-components';
import { withBase } from '@/lib/base-path.mjs';

export default async function Page(props: PageProps<'/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <PageActions markdownUrl={markdownUrl(page.url)} />
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    // Metadata URLs don't get Next's basePath.
    alternates: {
      canonical: withBase(page.url),
      types: { 'text/markdown': withBase(markdownUrl(page.url)) },
    },
  };
}
