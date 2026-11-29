'use client';

import { Search, X } from 'lucide-react';
import { useDeferredValue, useId, useMemo, useRef, useState } from 'react';
import { filterMessages } from '@/lib/error-lookup/filter';
import { appMessages, type App, type AppMessage } from '@/lib/error-lookup/messages';
import { messageParts } from '@/lib/error-lookup/parts';

const appNames: Record<App, string> = { tv: 'TV', phone: 'Phone' };

function countText(shown: number, total: number) {
  if (shown === total) return `${total} messages`;
  if (shown === 0) return 'No messages match';
  return `${shown} of ${total} messages match`;
}

/** A searchable list of the app's error messages, what each means and what to do. */
export function ErrorLookup() {
  const [query, setQuery] = useState('');
  const shownQuery = useDeferredValue(query);
  const results = useMemo(() => filterMessages(appMessages, shownQuery), [shownQuery]);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  const clear = () => {
    setQuery('');
    input.current?.focus();
  };

  return (
    <section aria-labelledby={`${id}-label`} className="not-prose my-6">
      <label id={`${id}-label`} htmlFor={`${id}-input`} className="text-sm font-medium">
        Search error messages
      </label>
      <div className="relative mt-2">
        <Search
          aria-hidden
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-fd-muted-foreground"
        />
        <input
          ref={input}
          id={`${id}-input`}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder="Type part of the message"
          aria-describedby={`${id}-count`}
          aria-controls={`${id}-list`}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              setQuery('');
            }
          }}
          className="w-full rounded-lg border border-fd-input bg-fd-background py-2.5 ps-9 pe-10 text-base text-fd-foreground placeholder:text-fd-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring sm:text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear the search"
            className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
      <p
        id={`${id}-count`}
        role="status"
        aria-live="polite"
        className="mt-2 text-sm text-fd-muted-foreground"
      >
        {countText(results.length, appMessages.length)}
      </p>

      {results.length > 0 ? (
        <ul id={`${id}-list`} aria-label="Error messages" className="mt-3 flex flex-col gap-3">
          {results.map((entry) => (
            <MessageCard key={entry.message} entry={entry} />
          ))}
        </ul>
      ) : (
        <p id={`${id}-list`} className="mt-3 rounded-xl border bg-fd-card p-4 text-sm">
          Try fewer words, or only part of a word. If the message still isn’t here, tell us about it
          in the app under Settings &gt; Report a bug.
        </p>
      )}
    </section>
  );
}

function MessageCard({ entry }: { entry: AppMessage }) {
  const apps = (Object.keys(entry.ids) as App[]).map((app) => appNames[app]);

  return (
    <li className="rounded-xl border bg-fd-card p-4 text-sm text-fd-card-foreground">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <p className="text-base font-medium">
          {messageParts(entry.message).map((part, index) =>
            part.fill ? (
              <var
                key={index}
                className="rounded bg-fd-muted px-1 font-mono text-[0.85em] not-italic text-fd-muted-foreground"
              >
                {part.text}
              </var>
            ) : (
              part.text
            ),
          )}
        </p>
        <p className="shrink-0 text-xs text-fd-muted-foreground">
          <span className="sr-only">Shown on: </span>
          {apps.join(' and ')}
        </p>
      </div>
      <dl className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
        <dt className="font-medium text-fd-muted-foreground">What it means</dt>
        <dd className="mb-2 sm:mb-0">{entry.meaning}</dd>
        <dt className="font-medium text-fd-muted-foreground">What to do</dt>
        <dd>{entry.action}</dd>
      </dl>
    </li>
  );
}
