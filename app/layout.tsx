import './global.css';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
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
        {/* The search client doesn't add Next's basePath, so the index URL is spelled out. */}
        <RootProvider search={{ options: { type: 'static', api: '/wiki/api/search' } }}>
          <DocsLayout {...baseOptions()} tree={source.getPageTree()}>
            {children}
          </DocsLayout>
        </RootProvider>
      </body>
    </html>
  );
}
