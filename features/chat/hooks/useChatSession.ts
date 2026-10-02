'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { useSendChatMessage } from './index';

export function useChatSession(projectId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput]       = useState('');
  const bottomRef               = useRef<HTMLDivElement>(null);
  const textareaRef             = useRef<HTMLTextAreaElement>(null);

  const { mutate: send, isPending } = useSendChatMessage(projectId);

  useEffect(() => {
    setMessages([]);
    setInput('');
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPending]);

  function clearSession() {
    setMessages([]);
    setInput('');
  }

  function sendMessage(text: string) {
    if (!text || isPending) return;

    setMessages(prev => [
      ...prev,
      { id: crypto.randomUUID(), role: 'user', content: text, timestamp: new Date() },
    ]);

    send(text, {
      onSuccess: (res) => {
        setMessages(prev => [
          ...prev,
          { id: crypto.randomUUID(), role: 'assistant', content: res.reply, timestamp: new Date() },
        ]);
      },
      onError: () => {
        setMessages(prev => [
          ...prev,
          { id: crypto.randomUUID(), role: 'assistant', content: 'Something went wrong. Please try again.', timestamp: new Date() },
        ]);
      },
    });
  }

  function submit() {
    const text = input.trim();
    if (!text) return;
    setInput('');
    sendMessage(text);
  }

  return { messages, input, setInput, submit, sendMessage, isPending, bottomRef, textareaRef, clearSession };
}
