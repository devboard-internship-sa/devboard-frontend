import { Bot, User } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../types';

interface Props {
  message: ChatMessageType;
}

function renderMarkdown(text: string, isUser: boolean): React.ReactNode[] {
  const lines = text.split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Numbered list item
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ''));
        i++;
      }
      nodes.push(
        <ol key={nodes.length} className="list-decimal pl-4 space-y-0.5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, isUser)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Bullet list item
    if (/^[-*]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s/, ''));
        i++;
      }
      nodes.push(
        <ul key={nodes.length} className="list-disc pl-4 space-y-0.5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, isUser)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Empty line — small gap
    if (line.trim() === '') {
      nodes.push(<div key={nodes.length} className="h-1" />);
      i++;
      continue;
    }

    // Regular paragraph
    nodes.push(<p key={nodes.length}>{renderInline(line, isUser)}</p>);
    i++;
  }

  return nodes;
}

function renderInline(text: string, isUser: boolean): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className={isUser ? 'text-white font-semibold' : 'text-[#172B4D] font-semibold'}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
          isUser ? 'bg-[#5B6AF0]' : 'bg-[#F4F5F7] border border-[#DFE1E6]'
        }`}
      >
        {isUser ? (
          <User size={14} className="text-white" />
        ) : (
          <Bot size={14} className="text-[#6B778C]" />
        )}
      </div>

      <div
        className={`max-w-[80%] rounded-lg px-3 py-2 text-[13px] leading-relaxed space-y-1 ${
          isUser
            ? 'bg-[#5B6AF0] text-white rounded-tr-sm'
            : 'bg-white border border-[#DFE1E6] text-[#172B4D] rounded-tl-sm'
        }`}
      >
        {isUser
          ? message.content
          : renderMarkdown(message.content, isUser)}
      </div>
    </div>
  );
}
