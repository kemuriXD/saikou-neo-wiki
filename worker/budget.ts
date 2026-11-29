// A daily cap on Ask AI answers for the whole site. The per-visitor rate limit
// stops one person asking too fast. This stops many people together using more
// than a set number of answers a day, so the model's cost has a ceiling on any
// Workers plan. One Durable Object holds the count, so every location shares it.

export const DAILY_ANSWERS = 400;

interface Storage {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
}

interface Used {
  day: string;
  count: number;
}

/** The UTC day, which is when the count starts again. */
export function dayOf(now: Date) {
  return now.toISOString().slice(0, 10);
}

export class AskBudget {
  private storage: Storage;

  constructor(state: { storage: Storage }) {
    this.storage = state.storage;
  }

  /** Takes one answer from today's budget. 204 when allowed, 429 when it's used up. */
  async fetch(): Promise<Response> {
    const day = dayOf(new Date());
    const used = await this.storage.get<Used>('used');
    const count = used?.day === day ? used.count : 0;
    if (count >= DAILY_ANSWERS) return new Response(null, { status: 429 });
    await this.storage.put<Used>('used', { day, count: count + 1 });
    return new Response(null, { status: 204 });
  }
}
