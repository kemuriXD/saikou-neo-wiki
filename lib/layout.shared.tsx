import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Logo } from '@/components/logo';
import { appRepoUrl, releasesUrl, siteUrl } from '@/lib/links';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <>
          <Logo />
          <span className="rounded-sm border px-1.5 text-xs font-medium text-fd-muted-foreground">
            Wiki
          </span>
        </>
      ),
    },
    githubUrl: appRepoUrl,
    links: [
      { text: 'saikou.tv', url: siteUrl, external: true },
      { text: 'Releases', url: releasesUrl, external: true },
    ],
  };
}
