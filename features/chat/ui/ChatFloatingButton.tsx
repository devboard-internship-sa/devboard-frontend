'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bot, X } from 'lucide-react';
import { ChatPanel } from './ChatPanel';

const PROJECT_PATH_RE = /^\/app\/projects\/([^/]+)/;

export function ChatFloatingButton() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const match = PROJECT_PATH_RE.exec(pathname ?? '');
  if (!match) return null;
  const projectId = match[1];

  return (
    <>
      <ChatPanel projectId={projectId} open={open} onClose={() => setOpen(false)} />
      <button
        onClick={() => setOpen(prev => !prev)}
        aria-label={open ? 'Close AI chat' : 'Open AI chat'}
        className={`fixed bottom-6 right-6 z-[60] w-12 h-12 rounded-full bg-[#5B6AF0] text-white shadow-lg hover:bg-[#4A59DF] transition-all duration-300 flex items-center justify-center ${
          open ? 'translate-x-[-372px]' : 'translate-x-0'
        }`}
      >
        {open ? <X size={20} /> : <Bot size={20} />}
      </button>
    </>
  );
}
