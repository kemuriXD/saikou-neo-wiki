'use client';
import { useId, useState } from 'react';
import {
  describeOutcome,
  STARTS,
  STATUS_LABELS,
  WATCH_LABELS,
  WATCHES,
  type Start,
} from '@/lib/sync-rules';

const chipClass =
  'cursor-pointer rounded-full border px-3 py-1.5 transition-colors not-has-checked:hover:bg-fd-accent not-has-checked:hover:text-fd-accent-foreground has-checked:border-fd-primary has-checked:bg-fd-primary has-checked:text-fd-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-fd-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-fd-card';

/** Pick where a show is on your AniList list and see what each watch does to it. */
export function SyncRules() {
  const [start, setStart] = useState<Start>('WATCHING');
  const name = useId();
  const caption =
    start === 'NONE'
      ? 'What AniList becomes when the show isn’t on your list'
      : `What AniList becomes when the show is ${STATUS_LABELS[start]}`;

  return (
    <section
      aria-label="AniList sync rules"
      className="not-prose my-6 rounded-xl border bg-fd-card p-4 text-sm text-fd-card-foreground"
    >
      <fieldset>
        <legend className="mb-3 font-medium">On your AniList list, the show is</legend>
        <div className="flex flex-wrap gap-2">
          {STARTS.map((option) => (
            <label key={option} className={chipClass}>
              <input
                type="radio"
                name={name}
                checked={start === option}
                onChange={() => setStart(option)}
                className="sr-only"
              />
              {STATUS_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <p aria-live="polite" className="sr-only">
        {caption}
      </p>

      <table className="mt-5 w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b text-fd-muted-foreground">
            <th scope="col" className="w-2/5 pr-3 pb-2 font-medium">
              What you watched
            </th>
            <th scope="col" className="pb-2 font-medium">
              What AniList becomes
            </th>
          </tr>
        </thead>
        <tbody>
          {WATCHES.map((watch) => {
            const { headline, details } = describeOutcome(start, watch);
            return (
              <tr key={watch} className="border-b align-top last:border-b-0">
                <th scope="row" className="py-3 pr-3 font-normal break-words">
                  {WATCH_LABELS[watch]}
                </th>
                <td className="py-3 break-words">
                  <p className="font-medium">{headline}</p>
                  {details.length > 0 && (
                    <ul className="mt-1 space-y-1 text-fd-muted-foreground">
                      {details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="mt-4 text-fd-muted-foreground">
        This is what happens when Update AniList is set to Always, or to Ask for each show and you
        chose to update it. Private mode stops all AniList updates.
      </p>
    </section>
  );
}
