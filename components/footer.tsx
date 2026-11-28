import { Logo } from '@/components/logo';
import { externalLinks, legalLinks } from '@/lib/links';

function ArrowUpRight() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="opacity-60 transition-[opacity,translate] duration-200 group-hover:opacity-100 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
    >
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

type FooterLink = { text: string; url: string };

function LinkGroup({
  title,
  links,
  external,
}: {
  title: string;
  links: FooterLink[];
  external?: boolean;
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      <p className="text-sm font-medium text-fd-foreground">{title}</p>
      <ul className="flex flex-col gap-2">
        {links.map((link) => (
          <li key={link.url}>
            <a
              href={link.url}
              className="group inline-flex items-center gap-1 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            >
              {link.text}
              {external && <ArrowUpRight />}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="not-prose mt-6 grid gap-8 rounded-2xl border bg-fd-card p-6 @2xl:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col gap-3">
        <Logo className="text-fd-foreground" />
        <p className="text-sm text-fd-muted-foreground">Anime, made for your TV.</p>
        <p className="mt-auto max-w-72 text-xs text-fd-muted-foreground">
          Saikou Neo ships with no video sources and hosts no content.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-8 @lg:gap-14">
        <LinkGroup title="Saikou Neo" links={externalLinks} external />
        <LinkGroup title="Legal" links={legalLinks} />
      </div>
    </footer>
  );
}
