'use client';

import { ChevronRight, CircleX, Search, X } from 'lucide-react';
import { useDeferredValue, useId, useMemo, useRef, useState } from 'react';
import { filterMessages } from '@/lib/error-lookup/filter';
import { appMessages, messageGroups, type AppMessage } from '@/lib/error-lookup/messages';
import { messageParts } from '@/lib/error-lookup/parts';

function countText(shown: number, query: string) {
  const typed = query.trim();
  if (!typed) return `${shown} messages`;
  if (shown === 0) return `No messages match "${typed}"`;
  return `${shown} ${shown === 1 ? 'message matches' : 'messages match'} "${typed}"`;
}

/**
 * A searchable list of the app's error messages. Each result opens to show
 * what it means and what to do.
 */
export function ErrorLookup() {
  const [query, setQuery] = useState('');
  const shownQuery = useDeferredValue(query);
  const results = useMemo(() => filterMessages(appMessages, shownQuery), [shownQuery]);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  const toggle = (message: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(message)) next.delete(message);
      else next.add(message);
      return next;
    });

  const clear = () => {
    setQuery('');
    input.current?.focus();
  };

  return (
    <section aria-labelledby={`${id}-label`} className="not-prose my-8 flex flex-col gap-3">
      <label id={`${id}-label`} htmlFor={`${id}-input`} className="sr-only">
        Search error messages
      </label>
      <div className="flex items-center gap-2.5 rounded-[10px] border-2 border-fd-border bg-fd-background px-3.5 py-[11px] focus-within:border-fd-ring">
        <Search
          aria-hidden
          absoluteStrokeWidth
          strokeWidth={1.75}
          className="size-[18px] shrink-0 text-fd-muted-foreground"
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
          placeholder="Search error messages"
          aria-describedby={`${id}-count`}
          aria-controls={`${id}-list`}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              setQuery('');
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-base leading-[26px] text-fd-foreground outline-none placeholder:text-fd-muted-foreground"
        />
        {query && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear the search"
            className="-m-1.5 shrink-0 rounded-md p-1.5 text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <X aria-hidden absoluteStrokeWidth strokeWidth={1.5} className="size-4" />
          </button>
        )}
      </div>
      <p
        id={`${id}-count`}
        role="status"
        aria-live="polite"
        className="text-xs font-medium text-fd-muted-foreground"
      >
        {countText(results.length, shownQuery)}
      </p>

      {!shownQuery.trim() ? (
        <div id={`${id}-list`} className="flex flex-col gap-6">
          {messageGroups.map((group, groupIndex) => (
            <div key={group.title} className="flex flex-col gap-3">
              <p
                id={`${id}-group-${groupIndex}`}
                className="text-xs leading-4 font-semibold tracking-[0.16em] text-fd-muted-foreground uppercase"
              >
                {group.title}
              </p>
              <ResultList
                labelledBy={`${id}-group-${groupIndex}`}
                messages={group.messages}
                panelPrefix={`${id}-${groupIndex}`}
                isOpen={(message) => open.has(message)}
                onToggle={toggle}
              />
            </div>
          ))}
        </div>
      ) : results.length > 0 ? (
        <ResultList
          id={`${id}-list`}
          label="Matching error messages"
          messages={results}
          panelPrefix={`${id}-match`}
          isOpen={(message) => results.length === 1 || open.has(message)}
          onToggle={toggle}
        />
      ) : (
        <p id={`${id}-list`} className="rounded-[10px] border bg-fd-card px-4 py-3.5 text-sm">
          Try fewer words, or only part of a word. If the message still isn’t here, tell us about it
          in the app under Settings &gt; Report a bug.
        </p>
      )}
    </section>
  );
}

function ResultList({
  id,
  label,
  labelledBy,
  messages,
  panelPrefix,
  isOpen,
  onToggle,
}: {
  id?: string;
  label?: string;
  labelledBy?: string;
  messages: AppMessage[];
  panelPrefix: string;
  isOpen: (message: string) => boolean;
  onToggle: (message: string) => void;
}) {
  return (
    <ul
      id={id}
      aria-label={label}
      aria-labelledby={labelledBy}
      className="overflow-hidden rounded-[10px] border bg-fd-card text-fd-card-foreground"
    >
      {messages.map((entry, index) => (
        <Result
          key={entry.message}
          entry={entry}
          panelId={`${panelPrefix}-${index}`}
          open={isOpen(entry.message)}
          onToggle={() => onToggle(entry.message)}
        />
      ))}
    </ul>
  );
}

function Result({
  entry,
  panelId,
  open,
  onToggle,
}: {
  entry: AppMessage;
  panelId: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="border-t first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-5 py-4 text-start hover:bg-fd-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fd-ring"
      >
        <CircleX
          aria-hidden
          absoluteStrokeWidth
          strokeWidth={1.5}
          className="size-4 shrink-0 text-fd-error"
        />
        <span className="min-w-0 flex-1 text-[15px] leading-6 font-semibold tracking-[-0.005em]">
          {messageParts(entry.message).map((part, index) =>
            part.fill ? (
              <var
                key={index}
                className="rounded bg-fd-muted px-1 font-mono text-[0.85em] font-normal not-italic text-fd-muted-foreground"
              >
                {part.text}
              </var>
            ) : (
              part.text
            ),
          )}
        </span>
        <ChevronRight
          aria-hidden
          absoluteStrokeWidth
          strokeWidth={1.5}
          className={`size-4 shrink-0 text-fd-muted-foreground transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
        />
      </button>
      <div id={panelId} hidden={!open} className="px-5 pt-1 pb-6 ps-[48px]">
        <dl className="flex flex-col gap-5 text-[15px] leading-6">
          <div className="flex flex-col gap-1.5">
            <dt className="text-xs leading-4 font-semibold tracking-[0.16em] text-fd-muted-foreground uppercase">
              What it means
            </dt>
            <dd>{entry.meaning}</dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="text-xs leading-4 font-semibold tracking-[0.16em] text-fd-muted-foreground uppercase">
              What to do
            </dt>
            <dd>{entry.action}</dd>
          </div>
        </dl>
      </div>
    </li>
  );
}
