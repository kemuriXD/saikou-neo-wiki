// Reads the request the chat panel sends. Only text parts are kept,
// and every length is capped so one request can't run up a large prompt.
import { HISTORY_LIMIT } from './context.ts';

export const MAX_QUESTION = 500;
export const MAX_EARLIER = 1000;

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}

type Result = { ok: true; question: string; history: Turn[] } | { ok: false; error: string };

function textOf(message: unknown) {
  if (typeof message !== 'object' || message === null) return null;
  const { role, parts } = message as { role?: unknown; parts?: unknown };
  if ((role !== 'user' && role !== 'assistant') || !Array.isArray(parts)) return null;
  const text = parts
    .filter((part) => part?.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text as string)
    .join('\n')
    .trim();
  return { role, content: text } as Turn;
}

export function readHistory(body: unknown): Result {
  const messages = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, error: 'Send a question.' };
  }

  const turns = messages.slice(-HISTORY_LIMIT).map(textOf);
  const last = turns.at(-1);
  if (!last || last.role !== 'user' || !last.content) {
    return { ok: false, error: 'Send a question.' };
  }
  if (last.content.length > MAX_QUESTION) {
    return { ok: false, error: `Keep questions under ${MAX_QUESTION} characters.` };
  }

  const history = turns
    .filter((turn): turn is Turn => turn !== null && turn.content.length > 0)
    .map((turn) =>
      turn === last ? turn : { ...turn, content: turn.content.slice(0, MAX_EARLIER) },
    );
  return { ok: true, question: last.content, history };
}
