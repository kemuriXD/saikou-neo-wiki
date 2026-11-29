'use client';
import { Popover } from '@base-ui/react/popover';
import { cn } from '@/lib/cn';

type PlannedProps = {
  /** The note in the popup. Say what is planned, not when. */
  children?: string;
  className?: string;
};

const defaultNote = 'Not built yet. This is planned for a later version.';

// A badge for a feature that isn't built yet. Hover, focus and tap show a short
// note. A button, so it works with the keyboard and on touch screens.
export function Planned({ children = defaultNote, className }: PlannedProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={150}
        className={cn(
          'not-prose inline-flex cursor-help items-center gap-1 rounded-full border border-fd-primary/40 bg-fd-accent px-2 py-px align-middle text-xs leading-5 font-medium text-fd-accent-foreground transition-colors hover:border-fd-primary focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-hidden data-popup-open:border-fd-primary',
          className,
        )}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        Planned
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={6} className="z-50">
          <Popover.Popup
            aria-label="Planned feature"
            className="max-w-64 origin-(--transform-origin) rounded-lg border bg-fd-popover px-3 py-2 text-sm text-fd-popover-foreground shadow-md focus-visible:outline-hidden data-closed:animate-fd-popover-out data-open:animate-fd-popover-in"
          >
            <Popover.Description>{children}</Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
