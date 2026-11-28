'use client';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { lazy, type ReactNode } from 'react';

// Loaded on its own so the search code stays out of the first page load.
const SearchDialog = lazy(() => import('@/components/search'));

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider theme={{ defaultTheme: 'dark' }} search={{ SearchDialog }}>
      {children}
    </RootProvider>
  );
}
