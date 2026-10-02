'use client';

import { Bot, RotateCcw, X } from 'lucide-react';
import { useChatSession } from '../hooks/useChatSession';
import { ChatMessageList } from './ChatMessageList';
import { ChatInput } from './ChatInput';
import { PromptSuggestions } from './PromptSuggestions';

interface Props {
  projectId: string;
  open: boolean;
  onClose: () => void;
}

export function ChatPanel({ projectId, open, onClose }: Props) {
  const { messages, input, setInput, submit, sendMessage, isPending, bottomRef, textareaRef, clearSession } =
    useChatSession(projectId);

  return (
    <>
      {/* Backdrop — subtle, doesn't block the page */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/10 transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-[380px] flex flex-col bg-white shadow-2xl border-l border-[#DFE1E6] transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#DFE1E6] shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#5B6AF0] flex items-center justify-center">
              <Bot size={13} className="text-white" />
            </div>
            <span className="text-[14px] font-semibold text-[#172B4D]">Analytics Assistant</span>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                onClick={clearSession}
                title="New session"
                className="p-1 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
              >
                <RotateCcw size={15} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <ChatMessageList messages={messages} isPending={isPending} bottomRef={bottomRef} />

        <div className="px-4 pt-3 shrink-0">
          {messages.length === 0 && <PromptSuggestions onSuggest={sendMessage} />}
        </div>

        <ChatInput
          value={input}
          onChange={setInput}
          onSubmit={submit}
          isPending={isPending}
          textareaRef={textareaRef}
        />
      </div>
    </>
  );
}
