import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AskBudget, DAILY_ANSWERS, dayOf } from './budget.ts';

function memoryStorage() {
  const data = new Map<string, unknown>();
  return {
    data,
    async get<T>(key: string) {
      return data.get(key) as T | undefined;
    },
    async put<T>(key: string, value: T) {
      data.set(key, value);
    },
  };
}

test('allows answers until the daily cap, then refuses', async () => {
  const budget = new AskBudget({ storage: memoryStorage() });
  for (let i = 0; i < DAILY_ANSWERS; i++) assert.equal((await budget.fetch()).status, 204);
  assert.equal((await budget.fetch()).status, 429);
});

test('a new UTC day starts the count again', async () => {
  const storage = memoryStorage();
  storage.data.set('used', { day: '2000-01-01', count: DAILY_ANSWERS });
  const budget = new AskBudget({ storage });
  assert.equal((await budget.fetch()).status, 204);
  assert.deepEqual(storage.data.get('used'), { day: dayOf(new Date()), count: 1 });
});
