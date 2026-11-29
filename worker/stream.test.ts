import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toUIStream } from './stream.ts';

function streamOf(chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

async function events(stream: ReadableStream<Uint8Array>) {
  const text = await new Response(stream).text();
  return text
    .split('\n\n')
    .filter(Boolean)
    .map((line) => line.replace(/^data: /, ''))
    .map((data) => (data === '[DONE]' ? data : JSON.parse(data)));
}

const sources = [{ url: '/pair', title: 'Pair your phone' }];

test('toUIStream lists the pages used, then streams the answer text', async () => {
  const ai = streamOf([
    'data: {"response":"Open the "}\n\ndata: {"resp',
    'onse":"phone app."}\n\n',
    'data: {"response":"","usage":{"total_tokens":9}}\n\ndata: [DONE]\n\n',
  ]);
  const out = await events(toUIStream(ai, sources, 'How do I pair?'));

  assert.equal(out[0].type, 'start');
  const input = out.find((e) => e.type === 'tool-input-available');
  assert.equal(input.toolName, 'search');
  assert.deepEqual(input.input, { query: 'How do I pair?', limit: 1 });
  const output = out.find((e) => e.type === 'tool-output-available');
  assert.equal(output.toolCallId, input.toolCallId);
  assert.deepEqual(output.output, [{ doc: sources[0] }]);

  const text = out
    .filter((e) => e.type === 'text-delta')
    .map((e) => e.delta)
    .join('');
  assert.equal(text, 'Open the phone app.');
  assert.ok(out.some((e) => e.type === 'text-start'));
  assert.ok(out.some((e) => e.type === 'text-end'));
  assert.equal(out.at(-2).type, 'finish');
  assert.equal(out.at(-1), '[DONE]');
});

test('toUIStream reads the chat completion format too', async () => {
  const ai = streamOf(['data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n', 'data: [DONE]\n\n']);
  const out = await events(toUIStream(ai, sources, 'q'));
  assert.equal(out.find((e) => e.type === 'text-delta').delta, 'Hi');
});

test('toUIStream ends with an error part when the answer breaks off', async () => {
  const ai = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('data: {"response":"Open"}\n\n'));
      controller.error(new Error('gone'));
    },
  });
  const out = await events(toUIStream(ai, sources, 'q'));
  const error = out.find((e) => e.type === 'error');
  assert.ok(error);
  assert.doesNotMatch(error.errorText, /gone/);
});

test('toUIStream stops reading the model when the reader cancels', async () => {
  let cancelled = false;
  const ai = new ReadableStream<Uint8Array>({
    pull(controller) {
      controller.enqueue(new TextEncoder().encode('data: {"response":"more "}\n\n'));
    },
    cancel() {
      cancelled = true;
    },
  });
  const reader = toUIStream(ai, sources, 'How do I pair?').getReader();
  await reader.read();
  await reader.cancel();
  assert.equal(cancelled, true);
});

test('toUIStream sends number chunks from the model as text', async () => {
  const ai = streamOf([
    'data: {"response":"It lasts "}\n\n',
    'data: {"response":10}\n\n',
    'data: [DONE]\n\n',
  ]);
  const deltas = (await events(toUIStream(ai, sources, 'How long?')))
    .filter((e) => e !== '[DONE]' && e.type === 'text-delta')
    .map((e) => e.delta);
  assert.deepEqual(deltas, ['It lasts ', '10']);
});
