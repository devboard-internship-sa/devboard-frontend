'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, X } from 'lucide-react';
import { useSendChatMessage } from '../hooks';
import { ChatMessage } from './ChatMessage';
import type { ChatMessage as ChatMessageType } from '../types';

interface Props {
  projectId: string;
  onClose: () => void;
}

export function ChatSidebar({ projectId, onClose }: Props) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput]       = useState('');
  const bottomRef               = useRef<HTMLDivElement>(null);
  const textareaRef             = useRef<HTMLTextAreaElement>(null);

  const { mutate: send, isPending } = useSendChatMessage(projectId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPending]);

  function submit() {
    const text = input.trim();
    if (!text || isPending) return;

    const userMsg: ChatMessageType = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    send(text, {
      onSuccess: (res) => {
        setMessages(prev => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: res.reply,
            timestamp: new Date(),
          },
        ]);
      },
      onError: () => {
        setMessages(prev => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: 'Something went wrong. Please try again.',
            timestamp: new Date(),
          },
        ]);
      },
    });
  }

  return (
    <div className="flex flex-col w-[360px] shrink-0 bg-white border-l border-[#DFE1E6] h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#DFE1E6]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#5B6AF0] flex items-center justify-center">
            <Bot size={13} className="text-white" />
          </div>
          <span className="text-[14px] font-semibold text-[#172B4D]">Analytics Assistant</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <div className="w-10 h-10 rounded-full bg-[#F4F5F7] border border-[#DFE1E6] flex items-center justify-center">
              <Bot size={20} className="text-[#6B778C]" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-[#172B4D]">Ask about this project</p>
              <p className="text-[12px] text-[#6B778C] mt-1">
                Ask about burndown, velocity, activity, or team members.
              </p>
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

      {/* Input */}
      <div className="px-4 py-3 border-t border-[#DFE1E6]">
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ask about this project…"
            rows={2}
            className="flex-1 rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] placeholder:text-[#A5ADBA] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none transition-colors"
          />
          <button
            onClick={submit}
            disabled={!input.trim() || isPending}
            className="p-2 rounded bg-[#5B6AF0] text-white hover:bg-[#4A59DF] disabled:opacity-50 transition-colors shrink-0"
          >
            <Send size={14} />
          </button>
        </div>
        <p className="text-[11px] text-[#A5ADBA] mt-1.5">↵ to send · Shift+↵ for new line</p>
      </div>
    </div>
  );
}
