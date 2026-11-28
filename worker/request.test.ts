import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_QUESTION, readHistory } from './request.ts';

const user = (text: string) => ({ role: 'user', parts: [{ type: 'text', text }] });
const assistant = (text: string) => ({ role: 'assistant', parts: [{ type: 'text', text }] });

test('readHistory keeps text parts and drops the page details part', () => {
  const body = {
    messages: [
      {
        role: 'user',
        parts: [
          { type: 'data-client', data: { location: 'x', title: 'y' } },
          { type: 'text', text: 'How do I pair?' },
        ],
      },
    ],
  };
  assert.deepEqual(readHistory(body), {
    ok: true,
    question: 'How do I pair?',
    history: [{ role: 'user', content: 'How do I pair?' }],
  });
});

test('readHistory keeps the last six messages', () => {
  const messages = [];
  for (let i = 0; i < 5; i++) messages.push(user(`q${i}`), assistant(`a${i}`));
  messages.push(user('last'));
  const result = readHistory({ messages });
  assert.ok(result.ok);
  assert.equal(result.history.length, 6);
  assert.equal(result.history.at(-1)!.content, 'last');
});

test('readHistory refuses a long question', () => {
  const result = readHistory({ messages: [user('x'.repeat(MAX_QUESTION + 1))] });
  assert.equal(result.ok, false);
});

test('readHistory refuses bad bodies', () => {
  for (const body of [
    null,
    {},
    { messages: 'hi' },
    { messages: [] },
    { messages: [assistant('a')] },
    { messages: [user('   ')] },
  ]) {
    assert.equal(readHistory(body).ok, false, JSON.stringify(body));
  }
});

test('readHistory shortens long earlier answers', () => {
  const result = readHistory({ messages: [user('q'), assistant('a'.repeat(5000)), user('next')] });
  assert.ok(result.ok);
  assert.ok(result.history[1]!.content.length <= 1000);
});
