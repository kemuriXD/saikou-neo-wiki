'use client';
import { Tooltip } from '@base-ui/react/tooltip';
import { Clock } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

type PlannedProps = {
  /** The note in the tooltip. Say what is planned, not when. */
  children?: string;
  className?: string;
};

const defaultNote = 'Not built yet. It is on the plan for a later version.';

// A badge for a feature that isn't built yet. The note opens on hover and
// keyboard focus, and a tap toggles it on touch screens. Screen readers get the
// note through aria-describedby whether or not it's open.
export function Planned({ children = defaultNote, className }: PlannedProps) {
  const [open, setOpen] = useState(false);
  const noteId = useId();

  return (
    <Tooltip.Root open={open} onOpenChange={setOpen}>
      <Tooltip.Trigger
        delay={150}
        closeOnClick={false}
        onClick={() => setOpen((value) => !value)}
        aria-describedby={noteId}
        className={cn(
          'not-prose inline-flex cursor-help items-center gap-1 rounded-full border bg-fd-secondary px-2 py-0.5 align-middle text-xs leading-4 font-medium text-fd-muted-foreground outline-hidden focus-visible:border-fd-ring focus-visible:ring-1 focus-visible:ring-fd-ring data-popup-open:border-fd-ring data-popup-open:ring-1 data-popup-open:ring-fd-ring',
          className,
        )}
      >
        <Clock aria-hidden className="size-3 shrink-0" strokeWidth={2.5} />
        Planned
      </Tooltip.Trigger>
      {/* Outside the button, so it describes the badge without becoming its name. */}
      <span id={noteId} className="sr-only">
        {children}
      </span>
      <Tooltip.Portal>
        <Tooltip.Positioner side="bottom" align="start" sideOffset={8} className="z-50">
          <Tooltip.Popup
            aria-hidden
            className="w-[232px] max-w-[calc(100vw-2rem)] origin-(--transform-origin) rounded-[10px] border bg-fd-popover px-2.5 py-2 text-sm leading-[21px] text-fd-popover-foreground shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)] data-closed:animate-fd-popover-out data-open:animate-fd-popover-in"
          >
            {children}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
