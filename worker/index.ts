// The Worker for the help site. Pages are static files. Only POST /wiki/api/chat
// runs this code (see run_worker_first in wrangler.jsonc): it answers readers'
// questions from the wiki's own pages with a hosted model.
import { buildMessages, pickPages, type WikiPage } from './context.ts';
import { readHistory } from './request.ts';
import { MODEL, type Env } from './env.ts';
import { toUIStream } from './stream.ts';

export { AskBudget } from './budget.ts';

const CHAT_PATH = '/wiki/api/chat';
const CONTEXT_PATH = '/wiki/api/ask-context';
const MAX_BODY = 32_000;
const MAX_ANSWER_TOKENS = 300;

// The panel shows these words as they are, with a button that opens search.
const MESSAGES = {
  method: 'Ask AI only takes questions sent from the help site.',
  site: 'Ask AI only takes questions sent from the help site.',
  size: 'That question is too long. Shorten it, or use search.',
  json: 'That request could not be read. Try again.',
  limited: "You're asking a lot of questions at once. Wait a minute and try again, or use search.",
  allocation:
    "Ask AI has used up today's free answers. It comes back at 00:00 UTC. Until then, use search.",
  down: "Ask AI isn't working right now. Use search to find what you need.",
};

function reply(status: number, message: string, headers: HeadersInit = {}) {
  return new Response(message, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

let pagesCache: Promise<WikiPage[]> | undefined;

function loadPages(env: Env, url: URL) {
  pagesCache ??= env.ASSETS.fetch(new URL(CONTEXT_PATH, url)).then((response) => {
    if (!response.ok) throw new Error(`ask context: ${response.status}`);
    return response.json() as Promise<WikiPage[]>;
  });
  pagesCache.catch(() => (pagesCache = undefined));
  return pagesCache;
}

function isAllocationError(error: unknown) {
  const text = String((error as Error)?.message ?? error);
  return /\b4006\b|neuron|daily free allocation/i.test(text);
}

function hostOf(origin: string) {
  // Sandboxed frames send "null", which isn't a URL.
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

/** The body as text, or null once it passes the cap, without reading the rest. */
async function readCapped(request: Request, cap: number) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

// One IPv6 home or phone network usually gets a whole /64, so the limit
// counts the /64 rather than each address in it.
function limitKey(ip: string) {
  if (!ip.includes(':')) return ip;
  const [head = '', tail = ''] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::')
    ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right]
    : left;
  return `${groups.slice(0, 4).join(':')}::/64`;
}

async function answer(request: Request, env: Env, url: URL) {
  if (request.method !== 'POST') return reply(405, MESSAGES.method, { allow: 'POST' });

  // Browsers always send Origin on POST. Only the help site itself may use this
  // endpoint, so requests from other sites or from scripts without one are refused.
  const origin = request.headers.get('origin');
  if (!origin || hostOf(origin) !== url.host) return reply(403, MESSAGES.site);

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return reply(413, MESSAGES.size);
  const raw = await readCapped(request, MAX_BODY);
  if (raw === null) return reply(413, MESSAGES.size);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, MESSAGES.json);
  }
  const read = readHistory(body);
  if (!read.ok) return reply(400, read.error);

  const key = limitKey(request.headers.get('cf-connecting-ip') ?? 'unknown');
  const { success } = await env.ASK_LIMIT.limit({ key });
  if (!success) return reply(429, MESSAGES.limited, { 'retry-after': '60' });

  // The site-wide cap for the day, checked last so refused requests don't use it up.
  const budget = env.ASK_BUDGET.get(env.ASK_BUDGET.idFromName('all'));
  const taken = await budget.fetch('https://budget/take');
  if (taken.status !== 204) return reply(503, MESSAGES.allocation, { 'retry-after': '3600' });

  try {
    const pages = pickPages(await loadPages(env, url), read.question);
    const stream = await env.AI.run(MODEL, {
      messages: buildMessages(pages, read.history),
      stream: true,
      max_tokens: MAX_ANSWER_TOKENS,
      temperature: 0.2,
    });
    if (!(stream instanceof ReadableStream)) throw new Error('ask: model did not stream');

    const sources = pages.map(({ url, title }) => ({ url, title }));
    return new Response(toUIStream(stream, sources, read.question), {
      headers: {
        'content-type': 'text/event-stream',
        'cache-control': 'no-store',
        'x-vercel-ai-ui-message-stream': 'v1',
      },
    });
  } catch (error) {
    if (isAllocationError(error)) return reply(503, MESSAGES.allocation, { 'retry-after': '3600' });
    console.error('ask: model call failed', error);
    return reply(503, MESSAGES.down);
  }
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === CHAT_PATH) return answer(request, env, url);
    return env.ASSETS.fetch(request);
  },
};

export default worker;
