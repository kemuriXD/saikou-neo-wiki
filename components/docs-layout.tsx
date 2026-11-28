'use client';
import { DocsLayout as Layout, type DocsLayoutProps } from 'fumadocs-ui/layouts/spacious';
import { lazy, Suspense, useState } from 'react';

const AIChat = lazy(() => import('@/components/ai/search'));

// The Spacious layout with the chat panel. The chat code loads the first time it opens
// and then stays mounted, so the conversation survives closing the panel.
export function DocsLayout(props: DocsLayoutProps) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const onOpenChange = (next: boolean) => {
    if (next) setLoaded(true);
    setOpen(next);
  };

  return (
    <Layout
      {...props}
      aiChat={{
        open,
        onOpenChange,
        panel: loaded ? (
          <Suspense>
            <AIChat open={open} onOpenChange={onOpenChange} />
          </Suspense>
        ) : null,
      }}
    />
  );
}
