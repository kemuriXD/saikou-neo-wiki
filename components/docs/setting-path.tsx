import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { cn } from '@/lib/cn';
import { settingSteps } from '@/lib/doc-components';

type SettingPathProps = {
  /** The steps, split by › or >, such as "Settings › Account › Update AniList". */
  path: string;
  className?: string;
};

// A settings path, shown inline as a small breadcrumb. Screen readers hear the
// steps with "then" between them instead of the chevrons.
export function SettingPath({ path, className }: SettingPathProps) {
  const steps = settingSteps(path);

  return (
    <span
      className={cn(
        'not-prose inline-flex flex-wrap items-center gap-x-1 gap-y-0.5 rounded-md border bg-fd-muted px-1.5 py-0.5 align-baseline text-[0.875em] leading-snug font-medium text-fd-foreground',
        className,
      )}
    >
      {steps.map((step, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              <ChevronRight aria-hidden className="size-3.5 shrink-0 text-fd-muted-foreground" />
              <span className="sr-only"> then </span>
            </>
          )}
          <span className={i === steps.length - 1 ? 'text-fd-primary' : undefined}>{step}</span>
        </Fragment>
      ))}
    </span>
  );
}
