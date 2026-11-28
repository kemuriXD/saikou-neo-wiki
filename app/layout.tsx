import './global.css';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import StaticSearchDialog from '@/components/search';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';

export const metadata: Metadata = {
  title: { default: 'Saikou Neo help', template: '%s | Saikou Neo help' },
  description: 'Help and guides for Saikou Neo.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ SearchDialog: StaticSearchDialog }}>
          <DocsLayout {...baseOptions()} tree={source.getPageTree()}>
            {children}
          </DocsLayout>
        </RootProvider>
      </body>
    </html>
  );
}
