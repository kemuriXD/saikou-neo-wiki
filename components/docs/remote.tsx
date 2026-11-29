import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { Fragment, type SVGProps } from 'react';
import { cn } from '@/lib/cn';
import { keysLabel, parseKeys, remoteKeys, type RemoteKey } from '@/lib/doc-components';

function PlayPause(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M3 5.5v13a.5.5 0 0 0 .77.42l9.5-6.5a.5.5 0 0 0 0-.84l-9.5-6.5A.5.5 0 0 0 3 5.5Z" />
      <rect x="15" y="5" width="2.5" height="14" rx="0.75" />
      <rect x="19.5" y="5" width="2.5" height="14" rx="0.75" />
    </svg>
  );
}

const icons: Partial<Record<RemoteKey, LucideIcon | typeof PlayPause>> = {
  up: ChevronUp,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
  back: Undo2,
  'play-pause': PlayPause,
};

type KeyProps = {
  /** up, down, left, right, ok, hold-ok, back or play-pause. */
  name: string;
  className?: string;
};

// One remote button, shown as a keycap. The icon is hidden from screen readers,
// which read the button's name instead.
export function Key({ name, className }: KeyProps) {
  const [key] = parseKeys(name);
  const Icon = icons[key];
  const hold = key === 'hold-ok';

  return (
    <kbd
      className={cn(
        'not-prose inline-flex h-[1.6em] min-w-[1.6em] items-center justify-center gap-1 rounded-md border border-b-2 border-fd-input bg-fd-card px-1.5 align-middle font-sans text-[0.8125em] leading-none font-semibold text-fd-foreground',
        className,
      )}
    >
      {Icon ? (
        <>
          <Icon aria-hidden className="size-[1.1em]" strokeWidth={2.25} />
          <span className="sr-only">{remoteKeys[key]}</span>
        </>
      ) : hold ? (
        <>
          <span aria-hidden className="font-medium text-fd-muted-foreground">
            Hold
          </span>
          <span aria-hidden>OK</span>
          <span className="sr-only">Hold OK</span>
        </>
      ) : (
        remoteKeys[key]
      )}
    </kbd>
  );
}

type RemoteProps = {
  /** Keys pressed in order, split by spaces or commas, such as "down down ok". */
  keys: string;
  className?: string;
};

// A run of remote presses, such as Down, Down, OK.
export function Remote({ keys, className }: RemoteProps) {
  const list = parseKeys(keys);

  return (
    <span
      role="group"
      aria-label={`Remote: ${keysLabel(list)}`}
      className={cn('not-prose inline-flex flex-wrap items-center gap-1 align-middle', className)}
    >
      {list.map((key, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <ChevronRight aria-hidden className="size-3 shrink-0 text-fd-muted-foreground" />
          )}
          <Key name={key} />
        </Fragment>
      ))}
    </span>
  );
}
