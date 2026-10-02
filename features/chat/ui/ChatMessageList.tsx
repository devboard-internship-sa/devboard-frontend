import { type RefObject } from 'react';
import { Bot, Loader2 } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';

interface Props {
  messages: ChatMessageType[];
  isPending: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export function ChatMessageList({
  messages,
  isPending,
  bottomRef,
  emptyTitle = 'Ask about this project',
  emptySubtitle = 'Ask about burndown, velocity, activity, or team members.',
}: Props) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
          <div className="w-10 h-10 rounded-full bg-[#F4F5F7] border border-[#DFE1E6] flex items-center justify-center">
            <Bot size={20} className="text-[#6B778C]" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#172B4D]">{emptyTitle}</p>
            <p className="text-[12px] text-[#6B778C] mt-1">{emptySubtitle}</p>
          </div>
        </div>
      )}

      {messages.map(msg => (
        <ChatMessage key={msg.id} message={msg} />
      ))}

      {isPending && (
        <div className="flex gap-2">
          <div className="shrink-0 w-7 h-7 rounded-full bg-[#F4F5F7] border border-[#DFE1E6] flex items-center justify-center">
            <Bot size={14} className="text-[#6B778C]" />
          </div>
          <div className="bg-white border border-[#DFE1E6] rounded-lg rounded-tl-sm px-3 py-2">
            <Loader2 size={14} className="animate-spin text-[#5B6AF0]" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
