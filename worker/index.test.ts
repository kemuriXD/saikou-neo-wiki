import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODEL, type Env } from './env.ts';
import worker from './index.ts';

const pages = [
  { url: '/pair', title: 'Pair your phone', description: '', text: 'Scan the code to pair.' },
];

function fakeEnv(
  overrides: Partial<{ limited: boolean; aiError: Error; budgetUsed: boolean }> = {},
) {
  const calls = {
    ai: [] as unknown[],
    assets: [] as string[],
    limitKeys: [] as string[],
    budget: 0,
  };
  const env: Env = {
    ASSETS: {
      async fetch(input) {
        const url = new URL(input instanceof Request ? input.url : String(input));
        calls.assets.push(url.pathname);
        if (url.pathname === '/wiki/api/ask-context') return Response.json(pages);
        return new Response('page');
      },
    },
    AI: {
      async run(model, input) {
        calls.ai.push({ model, input });
        if (overrides.aiError) throw overrides.aiError;
        return new Response('data: {"response":"Scan it."}\n\ndata: [DONE]\n\n').body;
      },
    },
    ASK_LIMIT: {
      async limit({ key }) {
        calls.limitKeys.push(key);
        return { success: !overrides.limited };
      },
    },
    ASK_BUDGET: {
      idFromName: (name) => name,
      get: () => ({
        async fetch() {
          calls.budget++;
          return new Response(null, { status: overrides.budgetUsed ? 429 : 204 });
        },
      }),
    },
  };
  return { env, calls };
}

function ask(body: unknown, init: RequestInit & { headers?: Record<string, string> } = {}) {
  return new Request('https://wiki.example/wiki/api/chat', {
    method: 'POST',
    body: JSON.stringify(body),
    ...init,
    headers: {
      'content-type': 'application/json',
      'cf-connecting-ip': '203.0.113.9',
      origin: 'https://wiki.example',
      ...init.headers,
    },
  });
}

const question = {
  messages: [{ role: 'user', parts: [{ type: 'text', text: 'How do I pair?' }] }],
};

test('other paths go to the static files', async () => {
  const { env, calls } = fakeEnv();
  const response = await worker.fetch(new Request('https://wiki.example/wiki'), env);
  assert.equal(await response.text(), 'page');
  assert.deepEqual(calls.assets, ['/wiki']);
});

test('a question streams an answer from the chosen model with the pages used', async () => {
  const { env, calls } = fakeEnv();
  const response = await worker.fetch(ask(question), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('x-vercel-ai-ui-message-stream'), 'v1');
  const body = await response.text();
  assert.match(body, /Scan it\./);
  assert.match(body, /"\/pair"/);
  assert.deepEqual(calls.limitKeys, ['203.0.113.9']);
  assert.equal(calls.budget, 1);
  const call = calls.ai[0] as { model: string; input: { stream: boolean; max_tokens: number } };
  assert.equal(call.model, MODEL);
  assert.equal(call.input.stream, true);
  assert.ok(call.input.max_tokens <= 300);
});

test('only POST is allowed', async () => {
  const { env } = fakeEnv();
  const response = await worker.fetch(new Request('https://wiki.example/wiki/api/chat'), env);
  assert.equal(response.status, 405);
});

test('requests from other sites are refused', async () => {
  const { env, calls } = fakeEnv();
  const response = await worker.fetch(
    ask(question, { headers: { origin: 'https://evil.example' } }),
    env,
  );
  assert.equal(response.status, 403);
  assert.equal(calls.ai.length, 0);
});

test('requests with no Origin are refused', async () => {
  const { env, calls } = fakeEnv();
  const request = new Request('https://wiki.example/wiki/api/chat', {
    method: 'POST',
    body: JSON.stringify(question),
  });
  assert.equal((await worker.fetch(request, env)).status, 403);
  assert.equal(calls.ai.length, 0);
});

test('once the daily answers are used up, questions get a 503 that points to search', async () => {
  const { env, calls } = fakeEnv({ budgetUsed: true });
  const response = await worker.fetch(ask(question), env);
  assert.equal(response.status, 503);
  const text = await response.text();
  assert.match(text, /today/i);
  assert.match(text, /search/i);
  assert.equal(calls.ai.length, 0);
});

test('large bodies are refused before reading', async () => {
  const { env, calls } = fakeEnv();
  const response = await worker.fetch(ask({ messages: [], pad: 'x'.repeat(40_000) }), env);
  assert.equal(response.status, 413);
  assert.equal(calls.ai.length, 0);
});

test('bad JSON gets a 400', async () => {
  const { env } = fakeEnv();
  const request = new Request('https://wiki.example/wiki/api/chat', {
    method: 'POST',
    body: '{',
    headers: { origin: 'https://wiki.example' },
  });
  assert.equal((await worker.fetch(request, env)).status, 400);
});

test('too many questions get a 429 that points to search', async () => {
  const { env, calls } = fakeEnv({ limited: true });
  const response = await worker.fetch(ask(question), env);
  assert.equal(response.status, 429);
  assert.match(await response.text(), /search/i);
  assert.equal(calls.ai.length, 0);
});

test('a used-up daily allocation gets a 503 that says so and points to search', async () => {
  const { env } = fakeEnv({
    aiError: new Error('4006: you have used up your daily free allocation of 10,000 neurons'),
  });
  const response = await worker.fetch(ask(question), env);
  assert.equal(response.status, 503);
  const text = await response.text();
  assert.match(text, /today/i);
  assert.match(text, /search/i);
});

test('an outage gets a 503 that points to search and hides the details', async () => {
  const { env } = fakeEnv({ aiError: new Error('internal upstream xyz') });
  const response = await worker.fetch(ask(question), env);
  assert.equal(response.status, 503);
  const text = await response.text();
  assert.match(text, /search/i);
  assert.doesNotMatch(text, /xyz/);
});

test('an Origin of null is refused, not a crash', async () => {
  const { env, calls } = fakeEnv();
  const response = await worker.fetch(ask(question, { headers: { origin: 'null' } }), env);
  assert.equal(response.status, 403);
  assert.equal(calls.ai.length, 0);
});

test('a large body without a length header is cut off', async () => {
  const { env, calls } = fakeEnv();
  const chunk = new TextEncoder().encode('x'.repeat(10_000));
  let sent = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (sent++ < 10) controller.enqueue(chunk);
      else controller.close();
    },
  });
  const request = new Request('https://wiki.example/wiki/api/chat', {
    method: 'POST',
    body,
    headers: { origin: 'https://wiki.example' },
    duplex: 'half',
  } as RequestInit);
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 413);
  assert.ok(sent < 10, `read ${sent} chunks`);
  assert.equal(calls.ai.length, 0);
});

test('IPv6 visitors share a limit across their /64', async () => {
  const { env, calls } = fakeEnv();
  await worker.fetch(
    ask(question, { headers: { 'cf-connecting-ip': '2001:db8:1:2:aaaa::1' } }),
    env,
  );
  await worker.fetch(
    ask(question, { headers: { 'cf-connecting-ip': '2001:db8:1:2:bbbb::9' } }),
    env,
  );
  assert.deepEqual(calls.limitKeys, ['2001:db8:1:2::/64', '2001:db8:1:2::/64']);
});
