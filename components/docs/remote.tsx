import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Undo2 } from 'lucide-react';
import type { SVGProps } from 'react';
import { cn } from '@/lib/cn';
import { parseKey, parseRows, remoteKeys, remoteRows, type RemoteKey } from '@/lib/doc-components';

// Play and pause side by side. Lucide has no single icon for it.
function PlayPause(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 5v14l8-7z" />
      <path d="M16 5v14M21 5v14" />
    </svg>
  );
}

const icons: Partial<Record<RemoteKey, typeof Undo2 | typeof PlayPause>> = {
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

// One remote button, drawn as a keycap. Icon keys keep their name for screen
// readers in hidden text.
export function Key({ name, className }: KeyProps) {
  const key = parseKey(name);
  const Icon = icons[key];

  return (
    <kbd
      className={cn(
        'not-prose inline-flex min-h-7 min-w-7 shrink-0 items-center justify-center rounded-md border border-b-2 border-fd-input bg-fd-secondary align-middle font-sans text-xs leading-4 font-medium text-fd-secondary-foreground',
        Icon ? 'size-7' : 'px-2 py-1',
        className,
      )}
    >
      {Icon ? (
        <>
          <Icon aria-hidden className="size-3.5" strokeWidth={2.5} />
          <span className="sr-only">{remoteKeys[key]}</span>
        </>
      ) : (
        remoteKeys[key]
      )}
    </kbd>
  );
}

type RemoteProps = {
  /** Rows to show, such as "dpad ok back". Leave it out to show them all. */
  keys?: string;
  className?: string;
};

// A legend of the remote buttons a TV page uses: dpad, ok, hold-ok, back and
// play-pause.
export function Remote({ keys, className }: RemoteProps) {
  const rows = parseRows(keys);

  return (
    <dl
      aria-label="Remote buttons"
      className={cn(
        'not-prose my-6 flex w-full max-w-[400px] flex-col overflow-hidden rounded-[10px] border bg-fd-card text-sm leading-[21px] text-fd-card-foreground',
        className,
      )}
    >
      {rows.map((row) => (
        <div key={row} className="flex items-center gap-4 border-t px-4 py-2.5 first:border-t-0">
          <dt className="flex w-[120px] shrink-0 items-center gap-1">
            {remoteRows[row].keys.map((key) => (
              <Key key={key} name={key} />
            ))}
          </dt>
          <dd className="min-w-0 flex-1">{remoteRows[row].action}</dd>
        </div>
      ))}
    </dl>
  );
}
