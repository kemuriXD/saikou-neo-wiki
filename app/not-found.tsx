import { DocsBody, DocsTitle } from 'fumadocs-ui/layouts/spacious/page';
import { DocsPage } from '@/components/docs-page';
import Link from 'next/link';

export default function NotFound() {
  return (
    <DocsPage>
      <DocsTitle>Page not found</DocsTitle>
      <DocsBody>
        <p>
          This page doesn&apos;t exist. <Link href="/">Go to the help home page</Link>.
        </p>
      </DocsBody>
    </DocsPage>
  );
}
