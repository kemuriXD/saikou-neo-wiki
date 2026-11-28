import './global.css';
import { Banner } from 'fumadocs-ui/components/banner';
import { DocsLayout } from 'fumadocs-ui/layouts/spacious';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { Provider } from '@/components/provider';
import { geistFontUrl } from '@/lib/fonts.generated';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';

export const metadata: Metadata = {
  title: { default: 'Saikou Neo help', template: '%s · Saikou Neo help' },
  description: 'Help and guides for Saikou Neo.',
  // Metadata URLs don't get Next's basePath, so /wiki is spelled out.
  icons: {
    icon: [
      { url: '/wiki/brand/favicon.svg', type: 'image/svg+xml' },
      { url: '/wiki/brand/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/wiki/brand/apple-touch-icon.png',
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  // Only the Geist file is preloaded. Geist Mono loads when it's used.
  preload(geistFontUrl, {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  });

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider>
          <Banner id="alpha" height="2.5rem" className="gap-2 bg-fd-accent text-fd-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-fd-primary" />
            Alpha. No public release yet.
          </Banner>
          <DocsLayout {...baseOptions()} tree={source.getPageTree()}>
            {children}
          </DocsLayout>
        </Provider>
      </body>
    </html>
  );
}
