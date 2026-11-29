import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  describeOutcome,
  progressUpdate,
  STARTS,
  syncOutcome,
  WATCHES,
  type Outcome,
  type Start,
  type Watch,
} from './sync-rules.ts';

const nothing: Outcome = {
  possible: true,
  changes: false,
  status: null,
  progress: 'same',
  startDate: 'same',
  finishDate: 'same',
  rewatches: 'same',
};
const impossible: Outcome = { ...nothing, possible: false };

function changed(
  status: Outcome['status'],
  rest: Partial<Omit<Outcome, 'possible' | 'changes' | 'status'>> = {},
): Outcome {
  return { ...nothing, changes: true, status, progress: 'up', ...rest };
}

// One expected answer for every list status and watch result, taken from the app's progressUpdate.
const expected: Record<Start, Record<Watch, Outcome>> = {
  NONE: {
    stopped: nothing,
    new: changed('WATCHING', { startDate: 'today' }),
    last: changed('COMPLETED', { startDate: 'today', finishDate: 'today' }),
    firstAgain: impossible,
    counted: impossible,
  },
  PLANNING: {
    stopped: nothing,
    new: changed('WATCHING', { startDate: 'today-if-empty' }),
    last: changed('COMPLETED', { startDate: 'today-if-empty', finishDate: 'today' }),
    firstAgain: nothing,
    counted: nothing,
  },
  WATCHING: {
    stopped: nothing,
    new: changed(null),
    last: changed('COMPLETED', { finishDate: 'today' }),
    firstAgain: nothing,
    counted: nothing,
  },
  PAUSED: {
    stopped: nothing,
    new: changed('WATCHING', { startDate: 'today-if-empty' }),
    last: changed('COMPLETED', { startDate: 'today-if-empty', finishDate: 'today' }),
    firstAgain: nothing,
    counted: nothing,
  },
  DROPPED: {
    stopped: nothing,
    new: changed('WATCHING', { startDate: 'today-if-empty' }),
    last: changed('COMPLETED', { startDate: 'today-if-empty', finishDate: 'today' }),
    firstAgain: nothing,
    counted: nothing,
  },
  COMPLETED: {
    stopped: nothing,
    new: nothing,
    last: { ...nothing, film: changed(null, { progress: 'same', rewatches: 'plus-one' }) },
    firstAgain: {
      ...changed('REWATCHING', { progress: 'restart' }),
      film: changed(null, { progress: 'same', rewatches: 'plus-one' }),
    },
    counted: nothing,
  },
  REWATCHING: {
    stopped: nothing,
    new: changed(null),
    last: changed('COMPLETED', { rewatches: 'plus-one' }),
    firstAgain: nothing,
    counted: nothing,
  },
};

for (const start of STARTS) {
  for (const watch of WATCHES) {
    test(`${start} then ${watch}`, () => {
      assert.deepEqual(syncOutcome(start, watch), expected[start][watch]);
    });
  }
}

test('every combination has a description', () => {
  for (const start of STARTS) {
    for (const watch of WATCHES) {
      const text = describeOutcome(start, watch);
      assert.ok(text.headline.length > 0 && text.detail.length > 0, `${start} ${watch}`);
    }
  }
});

test('describes a change step by step', () => {
  assert.deepEqual(describeOutcome('PAUSED', 'last'), {
    headline: 'AniList becomes Completed',
    detail:
      'Progress goes up to the episode you watched. The start date is set to today, if it has none. The finish date is set to today.',
  });
});

test('names the status a new entry gets', () => {
  assert.equal(describeOutcome('NONE', 'new').headline, 'AniList adds it as Watching');
  assert.equal(describeOutcome('WATCHING', 'new').headline, 'AniList stays Watching');
});

test('says why nothing changes', () => {
  assert.deepEqual(describeOutcome('WATCHING', 'counted'), {
    headline: 'AniList doesn’t change',
    detail: 'Progress only goes up.',
  });
  assert.equal(
    describeOutcome('COMPLETED', 'stopped').detail,
    'An episode counts once 80% of it has played.',
  );
});

test('adds the film case to a Completed show', () => {
  const text = describeOutcome('COMPLETED', 'firstAgain');
  assert.equal(text.headline, 'AniList becomes Rewatching');
  assert.match(text.detail, /A film watched again stays Completed/);
});

// The port itself, against cases from the app's own tests.
test('progress never passes the episode count', () => {
  assert.equal(
    progressUpdate(
      {
        episodes: 12,
        finished: true,
        entry: { status: 'WATCHING', progress: 5, hasStartDate: true, repeat: 0 },
      },
      13,
    ),
    null,
  );
});

test('a show still airing stays Watching at its newest episode', () => {
  const update = progressUpdate(
    {
      episodes: 12,
      finished: false,
      entry: { status: 'WATCHING', progress: 11, hasStartDate: true, repeat: 0 },
    },
    12,
  );
  assert.deepEqual(update, {
    progress: 12,
    status: null,
    startedAt: false,
    completedAt: false,
    repeat: null,
  });
});
