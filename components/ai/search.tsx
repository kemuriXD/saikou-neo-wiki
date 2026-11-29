'use client';
import { useChat } from '@ai-sdk/react';
import {
  DefaultChatTransport,
  type InferUITool,
  type Tool,
  type UIDataTypes,
  type UIMessage,
} from 'ai';
import { AIChatPanel, AIChatProvider, AIChatSearch } from './chat';
import { withBase } from '@/lib/base-path.mjs';
import { messagesToSend } from '@/lib/chat-request';

export type SearchTool = Tool<
  { query: string; limit: number },
  { doc?: { url: string; title: string } | null }[]
>;

export type ChatUIMessage = UIMessage<never, UIDataTypes, { search: InferUITool<SearchTool> }>;

const suggestions = [
  'How do I install the app?',
  'How do I pair my phone?',
  'Where do videos come from?',
];

// Loaded only when a reader first opens the chat, so the chat code stays out of
// the first page load. The layout owns the open state.
export default function AIChat({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const chat = useChat<ChatUIMessage>({
    id: 'search',
    throttle: 40,
    transport: new DefaultChatTransport({
      // The chat client doesn't add Next's basePath.
      api: withBase('/api/chat'),
      prepareSendMessagesRequest: ({ id, messages }) => ({
        body: { id, messages: messagesToSend(messages) },
      }),
    }),
  });

  return (
    <AIChatProvider
      chat={chat}
      renderPart={renderPart}
      open={open}
      onOpenChange={onOpenChange}
      description="Answers come only from these help pages and can be wrong. Check the linked page."
      suggestions={suggestions}
    >
      <AIChatPanel />
    </AIChatProvider>
  );
}

function renderPart(part: ChatUIMessage['parts'][number], live: boolean) {
  if (part.type === 'tool-search') return <AIChatSearch part={part} live={live} />;
}
