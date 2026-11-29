import { SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/cn';
import { settingSteps } from '@/lib/doc-components';

type SettingPathProps = {
  /** The steps, split by › or >, such as "Settings › Account › Update AniList". */
  path: string;
  className?: string;
};

// An on-screen menu path as a small inline breadcrumb. The last step is the
// setting itself. It sits inside paragraphs, where <nav> and <ol> aren't
// allowed, so spans carry the navigation and list roles instead.
export function SettingPath({ path, className }: SettingPathProps) {
  const steps = settingSteps(path);

  return (
    <span
      role="navigation"
      aria-label="Setting path"
      className={cn(
        'not-prose inline-flex items-center gap-1.5 rounded-md border bg-fd-muted px-2 py-[3px] align-middle text-sm leading-5 font-medium tracking-[-0.005em] text-fd-muted-foreground',
        className,
      )}
    >
      <SlidersHorizontal aria-hidden className="size-3.5 shrink-0" strokeWidth={2.15} />
      <span role="list" className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          return (
            <span key={i} role="listitem" className="inline-flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>›</span>}
              <span className={last ? 'font-semibold text-fd-foreground' : undefined}>{step}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
