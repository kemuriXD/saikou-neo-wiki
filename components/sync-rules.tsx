'use client';
import { useId, useState } from 'react';
import {
  describeOutcome,
  STARTS,
  STATUS_LABELS,
  WATCH_LABELS,
  WATCHES,
  type Start,
  type Watch,
} from '@/lib/sync-rules';

// Label/Default from the design: Geist Medium 14/20.
const labelText = 'text-sm leading-5 font-medium tracking-[-0.07px]';

function Picker<T extends string>({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-w-[min(220px,100%)] flex-1 flex-col gap-1.5">
      <label htmlFor={id} className={`${labelText} text-fd-muted-foreground`}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className={`${labelText} w-full cursor-pointer appearance-none rounded-[10px] border border-fd-input bg-fd-background py-[9px] pr-9 pl-3 text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-card focus-visible:outline-none`}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {labels[option]}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-fd-muted-foreground"
        >
          <path d="M4 6L8 10L12 6" />
        </svg>
      </div>
    </div>
  );
}

/** Pick your AniList list status and what you watched to see what AniList becomes. */
export function SyncRules() {
  const [start, setStart] = useState<Start>('WATCHING');
  const [watch, setWatch] = useState<Watch>('last');
  const { headline, detail } = describeOutcome(start, watch);

  return (
    <div className="not-prose my-6 flex flex-col gap-4 rounded-[10px] border bg-fd-card p-5 text-fd-card-foreground">
      <div className="flex flex-wrap gap-3">
        <Picker
          label="Your list status"
          value={start}
          options={STARTS}
          labels={STATUS_LABELS}
          onChange={setStart}
        />
        <Picker
          label="What you watched"
          value={watch}
          options={WATCHES}
          labels={WATCH_LABELS}
          onChange={setWatch}
        />
      </div>
      <div
        aria-live="polite"
        className="flex items-center gap-3 rounded-[10px] bg-fd-accent px-3.5 py-3"
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 text-fd-accent-foreground"
        >
          <path d="M2.25 9C2.25 7.20979 2.96116 5.4929 4.22703 4.22703C5.4929 2.96116 7.20979 2.25 9 2.25C10.887 2.2571 12.6983 2.99342 14.055 4.305L15.75 6" />
          <path d="M15.75 2.25V6H12" />
          <path d="M15.75 9C15.75 10.7902 15.0388 12.5071 13.773 13.773C12.5071 15.0388 10.7902 15.75 9 15.75C7.11296 15.7429 5.30173 15.0066 3.945 13.695L2.25 12" />
          <path d="M6 12H2.25V15.75" />
        </svg>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm break-words">
          <p className="leading-5 font-semibold tracking-[-0.07px] text-fd-foreground">
            {headline}
          </p>
          <p className="leading-[21px] text-fd-muted-foreground">{detail}</p>
        </div>
      </div>
    </div>
  );
}
