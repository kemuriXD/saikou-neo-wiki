'use client';
import { DocsPage as SpaciousPage, PageFooter } from 'fumadocs-ui/layouts/spacious/page';
import type { ComponentProps } from 'react';
import { SiteFooter } from '@/components/footer';

// The Spacious page with the site footer under the previous and next links,
// inside the page panel.
function Footer(props: ComponentProps<typeof PageFooter>) {
  return (
    <>
      <PageFooter {...props} />
      <SiteFooter />
    </>
  );
}

export function DocsPage(props: ComponentProps<typeof SpaciousPage>) {
  return <SpaciousPage {...props} slots={{ footer: Footer, ...props.slots }} />;
}
