// What watching an episode in Saikou Neo changes on AniList, for the SyncRules table.
// progressUpdate follows the app's own function of the same name in its shared module, so
// the table gives the app's answers. Dates are reduced to whether they're set to today.

export type ListStatus =
  'WATCHING' | 'PLANNING' | 'COMPLETED' | 'DROPPED' | 'PAUSED' | 'REWATCHING';

export interface ListEntry {
  status: ListStatus;
  progress: number;
  hasStartDate: boolean;
  repeat: number;
}

export interface ShowEntry {
  /** The episode count, if AniList knows it. */
  episodes: number | null;
  /** The reader's entry, or null when the show isn't on their list. */
  entry: ListEntry | null;
  /** Whether the show has finished airing. */
  finished: boolean;
}

export interface ProgressUpdate {
  progress: number;
  status: ListStatus | null;
  startedAt: boolean;
  completedAt: boolean;
  repeat: number | null;
}

/** What finishing `episode` of `show` saves on AniList, or null when nothing changes. */
export function progressUpdate(show: ShowEntry, episode: number): ProgressUpdate | null {
  if (episode < 1 || (show.episodes !== null && episode > show.episodes)) return null;
  const entry = show.entry;
  const last = show.finished && episode === show.episodes;
  const update = (rest: Partial<ProgressUpdate>): ProgressUpdate => ({
    progress: episode,
    status: null,
    startedAt: false,
    completedAt: false,
    repeat: null,
    ...rest,
  });

  if (entry?.status === 'COMPLETED') {
    if (episode !== 1) return null;
    // A film watched again is a whole rewatch at once.
    if (last) return update({ repeat: entry.repeat + 1 });
    return update({ status: 'REWATCHING' });
  }
  if (entry && entry.progress >= episode) return null;
  const completed = last ? 'COMPLETED' : null;
  switch (entry?.status) {
    case 'REWATCHING':
      return update({ status: completed, repeat: last ? entry.repeat + 1 : null });
    case 'WATCHING':
      return update({ status: completed, completedAt: last });
    default:
      return update({
        status: last ? 'COMPLETED' : 'WATCHING',
        startedAt: entry?.hasStartDate !== true,
        completedAt: last,
      });
  }
}

/** Where the show sits on the reader's list before they watch. NONE is not on the list. */
export type Start = 'NONE' | ListStatus;

export const STARTS: readonly Start[] = [
  'NONE',
  'PLANNING',
  'WATCHING',
  'PAUSED',
  'DROPPED',
  'COMPLETED',
  'REWATCHING',
];

/**
 * What the reader watched: stopped before an episode counted, a new episode that isn't the
 * last, the last episode of a show that has finished airing, episode 1 again, or another
 * episode that's already counted.
 */
export type Watch = 'stopped' | 'new' | 'last' | 'firstAgain' | 'counted';

export const WATCHES: readonly Watch[] = ['stopped', 'new', 'last', 'firstAgain', 'counted'];

export interface Outcome {
  /** False when the combination can't happen. */
  possible: boolean;
  changes: boolean;
  /** The new status, or null when it stays as it was. */
  status: ListStatus | null;
  progress: 'same' | 'up' | 'restart';
  startDate: 'same' | 'today' | 'today-if-empty';
  finishDate: 'same' | 'today';
  rewatches: 'same' | 'plus-one';
  /** What happens instead when the show is a single-episode film, where that differs. */
  film?: Outcome;
}

// A 12-episode show that has finished airing, five episodes in, or all of them once Completed.
const EPISODES = 12;
const IN_PROGRESS = 5;

function entryFor(start: Start, hasStartDate: boolean, film: boolean): ListEntry | null {
  if (start === 'NONE') return null;
  const progress = start === 'COMPLETED' ? (film ? 1 : EPISODES) : film ? 0 : IN_PROGRESS;
  return { status: start, progress, hasStartDate, repeat: 0 };
}

function episodeFor(watch: Watch, entry: ListEntry | null, episodes: number): number | null {
  const progress = entry?.progress ?? 0;
  switch (watch) {
    case 'stopped':
      return null;
    case 'new':
      return progress + 1;
    case 'last':
      return episodes;
    case 'firstAgain':
      return 1;
    case 'counted':
      return Math.max(1, progress - 2);
  }
}

function outcomeFor(start: Start, watch: Watch, film: boolean): Outcome {
  const episodes = film ? 1 : EPISODES;
  const run = (hasStartDate: boolean) => {
    const entry = entryFor(start, hasStartDate, film);
    const episode = episodeFor(watch, entry, episodes);
    const update =
      episode === null ? null : progressUpdate({ episodes, entry, finished: true }, episode);
    return { entry, update };
  };
  const without = run(false);
  const withDate = run(true);
  const base: Outcome = {
    possible: true,
    changes: false,
    status: null,
    progress: 'same',
    startDate: 'same',
    finishDate: 'same',
    rewatches: 'same',
  };
  const counts = watch === 'firstAgain' || watch === 'counted';
  if (start === 'NONE' && counts) return { ...base, possible: false };
  const { entry, update } = without;
  if (!update) return base;
  const before = entry?.progress ?? 0;
  return {
    ...base,
    changes: true,
    status: update.status,
    progress: update.progress > before ? 'up' : update.progress < before ? 'restart' : 'same',
    startDate: !update.startedAt ? 'same' : withDate.update?.startedAt ? 'today' : 'today-if-empty',
    finishDate: update.completedAt ? 'today' : 'same',
    rewatches: update.repeat !== null ? 'plus-one' : 'same',
  };
}

/** What AniList becomes when the show is `start` on the reader's list and they `watch`. */
export function syncOutcome(start: Start, watch: Watch): Outcome {
  const outcome = outcomeFor(start, watch, false);
  // Only a Completed film behaves differently: watching it again counts a whole rewatch.
  if (start === 'COMPLETED' && (watch === 'last' || watch === 'firstAgain')) {
    return { ...outcome, film: outcomeFor(start, watch, true) };
  }
  return outcome;
}

export const STATUS_LABELS: Record<Start, string> = {
  NONE: 'Not on your list',
  PLANNING: 'Planning',
  WATCHING: 'Watching',
  PAUSED: 'Paused',
  DROPPED: 'Dropped',
  COMPLETED: 'Completed',
  REWATCHING: 'Rewatching',
};

export const WATCH_LABELS: Record<Watch, string> = {
  stopped: 'Stopped before 80% of an episode',
  new: 'Finished a new episode that isn’t the last',
  last: 'Finished the last episode of a show that has finished airing',
  firstAgain: 'Finished episode 1 again',
  counted: 'Finished another episode that’s already counted',
};

export interface Description {
  headline: string;
  details: string[];
}

const FILM_LINE = 'A film watched again stays Completed, and its rewatch count goes up by 1.';

function whyNothing(start: Start, watch: Watch): string {
  if (watch === 'stopped') return 'An episode counts once 80% of it has played.';
  if (start === 'COMPLETED') return 'On a Completed show, only episode 1 starts a rewatch.';
  return 'Progress only goes up.';
}

/** The words the table shows for one combination. */
export function describeOutcome(start: Start, watch: Watch): Description {
  const outcome = syncOutcome(start, watch);
  const film = outcome.film ? [FILM_LINE] : [];
  if (!outcome.possible) {
    return {
      headline: 'Can’t happen',
      details: ['Nothing is counted yet on a show that isn’t on your list.'],
    };
  }
  if (!outcome.changes) {
    return { headline: 'Nothing changes', details: [whyNothing(start, watch), ...film] };
  }
  const headline =
    start === 'NONE'
      ? `Added as ${STATUS_LABELS[outcome.status ?? 'WATCHING']}`
      : outcome.status
        ? `Becomes ${STATUS_LABELS[outcome.status]}`
        : `Stays ${STATUS_LABELS[start]}`;
  const details: string[] = [];
  if (outcome.progress === 'up') details.push('Progress goes up to the episode you watched.');
  if (outcome.progress === 'restart') details.push('Progress starts again at 1.');
  if (outcome.startDate === 'today') details.push('Start date is set to today.');
  if (outcome.startDate === 'today-if-empty') {
    details.push('Start date is set to today, if it has none.');
  }
  if (outcome.finishDate === 'today') details.push('Finish date is set to today.');
  if (outcome.rewatches === 'plus-one') details.push('Rewatch count goes up by 1.');
  return { headline, details: [...details, ...film] };
}
