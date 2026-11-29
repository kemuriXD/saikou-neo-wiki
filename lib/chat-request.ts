// What the Ask AI panel sends with each question. The panel keeps the whole chat,
// but the Worker only reads the text of the last few turns, so only that is sent.
// Sending everything would push long chats past the Worker's size cap.
import { HISTORY_LIMIT } from '../worker/context.ts';
import { MAX_EARLIER } from '../worker/request.ts';

interface ChatMessage {
  role: string;
  parts: readonly { type: string; text?: string }[];
}

export interface SentMessage {
  role: string;
  parts: { type: 'text'; text: string }[];
}

export function messagesToSend(messages: readonly ChatMessage[]): SentMessage[] {
  const recent = messages.slice(-HISTORY_LIMIT);
  return recent.map((message, i) => {
    const text = message.parts
      .filter((part) => part.type === 'text' && typeof part.text === 'string')
      .map((part) => part.text as string)
      .join('\n');
    // The Worker cuts earlier turns to this length anyway.
    const last = i === recent.length - 1;
    return {
      role: message.role,
      parts: [{ type: 'text', text: last ? text : text.slice(0, MAX_EARLIER) }],
    };
  });
}
