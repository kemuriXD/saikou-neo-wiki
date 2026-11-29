import type { AppMessage } from './messages.ts';

// Lower case, straight apostrophes and single spaces, so "couldn't" typed on a
// keyboard finds the app's "Couldn’t".
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function words(query: string): string[] {
  return normalize(query)
    .split(' ')
    .filter((word) => /[\p{L}\p{N}]/u.test(word));
}

/**
 * The messages that hold every word of the query, as part of a word and in any
 * order. Ones that match in the message itself come before ones that only match
 * in what it means or what to do. An empty query keeps them all.
 */
export function filterMessages(messages: AppMessage[], query: string): AppMessage[] {
  const wanted = words(query);
  if (wanted.length === 0) return messages;

  const inMessage: AppMessage[] = [];
  const elsewhere: AppMessage[] = [];
  for (const entry of messages) {
    const message = normalize(entry.message);
    const all = `${message} ${normalize(entry.meaning)} ${normalize(entry.action)}`;
    if (!wanted.every((word) => all.includes(word))) continue;
    (wanted.every((word) => message.includes(word)) ? inMessage : elsewhere).push(entry);
  }
  return [...inMessage, ...elsewhere];
}
