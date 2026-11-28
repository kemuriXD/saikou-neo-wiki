import { Logo } from '@/components/logo';
import { externalLinks, legalLinks } from '@/lib/links';

function ArrowUpRight() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={14}
      height={14}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

const linkClass = 'transition-colors hover:text-fd-foreground';

export function SiteFooter() {
  return (
    <footer className="flex flex-col gap-4 border-t px-4 py-7 text-sm font-medium text-fd-muted-foreground [grid-area:footer] md:px-8 xl:px-16">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Logo className="text-fd-foreground" />
        <p className="font-normal">Anime, made for your TV.</p>
      </div>
      <div className="flex flex-col gap-x-5 gap-y-2 md:flex-row md:flex-wrap md:justify-between">
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {legalLinks.map((link) => (
            <li key={link.url}>
              <a href={link.url} className={linkClass}>
                {link.text}
              </a>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {externalLinks.map((link) => (
            <li key={link.url}>
              <a href={link.url} className={`inline-flex items-center gap-1 ${linkClass}`}>
                {link.text}
                <ArrowUpRight />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs">Saikou Neo ships with no video sources and hosts no content.</p>
    </footer>
  );
}
