'use client';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { MarkdownCopyButton } from 'fumadocs-ui/layouts/spacious/page';
import { withBase } from '@/lib/base-path.mjs';

const itemClass =
  'inline-flex items-center gap-2 rounded-lg p-2 text-sm transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground [&_svg]:size-4';

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d={path} />
    </svg>
  );
}

const icons = {
  markdown: 'M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z',
  chatgpt:
    'M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.5-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .75 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.2 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.08m-9.02 12.61a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.5 4.5M3.6 18.3a4.47 4.47 0 0 1-.53-3.01l.14.08 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06l-4.84 2.8a4.5 4.5 0 0 1-6.14-1.65M2.34 7.9a4.49 4.49 0 0 1 2.37-1.98v5.68a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0L4 14.02a4.5 4.5 0 0 1-1.66-6.12m16.6 3.86-5.84-3.39 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.68a.79.79 0 0 0-.4-.66m2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66zM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.8.8 0 0 0-.39.68zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5z',
  claude:
    'M17.3 3.54h-3.67l6.7 16.92H24zm-10.6 0L0 20.46h3.74l1.37-3.55h7.01l1.37 3.55h3.74L10.54 3.54zm-.37 10.22 2.29-5.94 2.29 5.94z',
};

// Built when the menu opens, so the page address comes from the browser.
function Items({ markdownUrl }: { markdownUrl: string }) {
  const prompt = `Read ${window.location.href}, I want to ask questions about it.`;
  const items = [
    { title: 'View as Markdown', href: withBase(markdownUrl), icon: icons.markdown },
    {
      title: 'Open in ChatGPT',
      href: `https://chatgpt.com/?${new URLSearchParams({ prompt, hints: 'search' })}`,
      icon: icons.chatgpt,
    },
    {
      title: 'Open in Claude',
      href: `https://claude.ai/new?${new URLSearchParams({ q: prompt })}`,
      icon: icons.claude,
    },
  ];

  return items.map((item) => (
    <a
      key={item.title}
      href={item.href}
      target="_blank"
      rel="noreferrer noopener"
      className={itemClass}
    >
      <Icon path={item.icon} />
      {item.title}
    </a>
  ));
}

export function PageActions({ markdownUrl }: { markdownUrl: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b pb-6">
      <MarkdownCopyButton markdownUrl={markdownUrl} />
      <Popover>
        <PopoverTrigger
          className={buttonVariants({
            variant: 'secondary',
            size: 'sm',
            className:
              'gap-2 data-popup-open:bg-fd-accent data-popup-open:text-fd-accent-foreground',
          })}
        >
          Open
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-3.5 text-fd-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex flex-col">
          <Items markdownUrl={markdownUrl} />
        </PopoverContent>
      </Popover>
    </div>
  );
}
