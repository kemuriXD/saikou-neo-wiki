import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messagesToSend } from './chat-request.ts';
import { HISTORY_LIMIT } from '../worker/context.ts';
import { MAX_EARLIER, readHistory } from '../worker/request.ts';

function turn(role: string, text: string) {
  return {
    role,
    parts: [
      {
        type: 'tool-search',
        input: { query: text },
        output: [{ doc: { url: '/a', title: 'A' } }],
      },
      { type: 'text', text },
    ],
  };
}

test('sends only the last turns, as text', () => {
  const chat = Array.from({ length: 20 }, (_, i) =>
    turn(i % 2 ? 'assistant' : 'user', `turn ${i}`),
  );
  chat.push(turn('user', 'last question'));

  const sent = messagesToSend(chat);

  assert.equal(sent.length, HISTORY_LIMIT);
  assert.deepEqual(sent.at(-1), {
    role: 'user',
    parts: [{ type: 'text', text: 'last question' }],
  });
  assert.ok(sent.every((message) => message.parts.every((part) => part.type === 'text')));
});

test('a long chat stays well under the Worker size cap', () => {
  const long = 'x'.repeat(5000);
  const chat = Array.from({ length: 40 }, (_, i) => turn(i % 2 ? 'assistant' : 'user', long));
  chat.push(turn('user', 'short'));

  const body = JSON.stringify({ id: 'search', messages: messagesToSend(chat) });

  assert.ok(body.length < 32_000, `body is ${body.length} bytes`);
  const read = readHistory(JSON.parse(body));
  assert.ok(read.ok);
  assert.equal(read.question, 'short');
});

test('earlier turns are cut to the length the Worker keeps', () => {
  const sent = messagesToSend([turn('assistant', 'y'.repeat(3000)), turn('user', 'q')]);
  assert.equal(sent[0]?.parts[0]?.text.length, MAX_EARLIER);
});
