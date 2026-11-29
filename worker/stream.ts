// Turns the model's event stream into the stream format the chat panel reads.
// The panel first shows the pages used, as a finished "search" step, then the answer.

export interface Source {
  url: string;
  title: string;
}

function event(data: unknown) {
  return `data: ${typeof data === 'string' ? data : JSON.stringify(data)}\n\n`;
}

function deltaOf(line: string) {
  if (!line.startsWith('data:')) return '';
  const data = line.slice(5).trim();
  if (!data || data === '[DONE]') return '';
  try {
    const json = JSON.parse(data);
    // Most models send { response }. Newer ones send the chat completion shape.
    const delta = json.response ?? json.choices?.[0]?.delta?.content;
    // A chunk that is only digits, such as "10", can arrive as a JSON number.
    return typeof delta === 'string' || typeof delta === 'number' ? String(delta) : '';
  } catch {
    return '';
  }
}

export function toUIStream(
  ai: ReadableStream<Uint8Array>,
  sources: Source[],
  question: string,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const id = crypto.randomUUID();
  const toolCallId = `pages-${id}`;
  const textId = `text-${id}`;
  let buffer = '';
  let started = false;
  const reader = ai.getReader();
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (data: unknown) => {
        if (!cancelled) controller.enqueue(encoder.encode(event(data)));
      };
      const text = (delta: string) => {
        if (!delta) return;
        if (!started) send({ type: 'text-start', id: textId });
        started = true;
        send({ type: 'text-delta', id: textId, delta });
      };

      send({ type: 'start', messageId: id });
      send({ type: 'start-step' });
      send({
        type: 'tool-input-available',
        toolCallId,
        toolName: 'search',
        input: { query: question, limit: sources.length },
      });
      send({
        type: 'tool-output-available',
        toolCallId,
        output: sources.map((doc) => ({ doc })),
      });

      const decoder = new TextDecoder();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) text(deltaOf(line));
        }
        text(deltaOf(buffer));
        if (started) send({ type: 'text-end', id: textId });
        send({ type: 'finish-step' });
        send({ type: 'finish' });
      } catch (error) {
        if (cancelled) return;
        console.error('ask: answer stream broke off', error);
        send({
          type: 'error',
          errorText: 'The answer stopped part way. Try again, or use search.',
        });
      }
      if (cancelled) return;
      controller.enqueue(encoder.encode(event('[DONE]')));
      controller.close();
    },
    // The reader pressed Stop or closed the panel: stop the model too.
    cancel(reason) {
      cancelled = true;
      return reader.cancel(reason);
    },
  });
}
