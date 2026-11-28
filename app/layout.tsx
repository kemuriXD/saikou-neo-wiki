import './global.css';
import { Banner } from 'fumadocs-ui/components/banner';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { SiteFooter } from '@/components/footer';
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

// The Fumadocs grid with a footer row under the page and the TOC. The footer
// stays out of the outer flexible column so it never widens it on phones.
const gridTemplate = `"sidebar sidebar header toc toc"
"sidebar sidebar toc-popover toc toc"
"sidebar sidebar tabs toc toc"
"sidebar sidebar main toc toc" 1fr
"sidebar sidebar footer footer ." / minmax(min-content, 1fr) var(--fd-sidebar-col) minmax(0, calc(var(--fd-layout-width,97rem) - var(--fd-sidebar-width) - var(--fd-toc-width))) var(--fd-toc-width) minmax(min-content, 1fr)`;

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
        {/* The search client doesn't add Next's basePath, so the index URL is spelled out. */}
        <RootProvider
          theme={{ defaultTheme: 'dark' }}
          search={{ options: { type: 'static', api: '/wiki/api/search' } }}
        >
          <Banner id="alpha" height="2.5rem" className="gap-2 bg-fd-accent text-fd-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-fd-primary" />
            Alpha. No public release yet.
          </Banner>
          <DocsLayout
            {...baseOptions()}
            tree={source.getPageTree()}
            containerProps={{ style: { gridTemplate } }}
          >
            {children}
            <SiteFooter />
          </DocsLayout>
        </RootProvider>
      </body>
    </html>
  );
}
