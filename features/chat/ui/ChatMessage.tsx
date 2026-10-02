import { Bot, User } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../types';

interface Props {
  message: ChatMessageType;
}

function renderInline(text: string, isUser: boolean): React.ReactNode[] {
  // Split on **bold**, *italic*, `code`
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className={isUser ? 'font-semibold' : 'text-[#172B4D] font-semibold'}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className={`font-mono text-[11px] px-1 py-0.5 rounded ${
            isUser ? 'bg-[#4A59DF]' : 'bg-[#F4F5F7] text-[#172B4D]'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderMarkdown(text: string, isUser: boolean): React.ReactNode[] {
  const lines = text.split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      nodes.push(
        <pre
          key={nodes.length}
          className="bg-[#F4F5F7] border border-[#DFE1E6] rounded p-2.5 text-[11px] font-mono overflow-x-auto my-1 leading-relaxed"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      nodes.push(
        <p key={nodes.length} className="font-semibold text-[13px] text-[#172B4D] mt-2 mb-0.5">
          {renderInline(line.slice(4), isUser)}
        </p>,
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      nodes.push(
        <p key={nodes.length} className="font-bold text-[14px] text-[#172B4D] mt-2 mb-0.5">
          {renderInline(line.slice(3), isUser)}
        </p>,
      );
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      nodes.push(
        <p key={nodes.length} className="font-bold text-[15px] text-[#172B4D] mt-2 mb-1">
          {renderInline(line.slice(2), isUser)}
        </p>,
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      nodes.push(<hr key={nodes.length} className="border-[#DFE1E6] my-2" />);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      nodes.push(
        <blockquote
          key={nodes.length}
          className="border-l-2 border-[#5B6AF0] pl-3 text-[#6B778C] italic"
        >
          {renderInline(line.slice(2), isUser)}
        </blockquote>,
      );
      i++;
      continue;
    }

    // Numbered list — collect consecutive items, preserve original number
    if (/^\d+\.\s/.test(line)) {
      const items: { num: string; text: string }[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        const m = lines[i].match(/^(\d+)\.\s(.*)/);
        if (m) items.push({ num: m[1], text: m[2] });
        i++;
      }
      nodes.push(
        <div key={nodes.length} className="space-y-0.5">
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-1.5">
              <span className="shrink-0 font-medium">{item.num}.</span>
              <span>{renderInline(item.text, isUser)}</span>
            </div>
          ))}
        </div>,
      );
      continue;
    }

    // Bullet list — collect consecutive items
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

    // Empty line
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
        className={`max-w-[82%] rounded-lg px-3 py-2 text-[13px] leading-relaxed space-y-1 ${
          isUser
            ? 'bg-[#5B6AF0] text-white rounded-tr-sm'
            : 'bg-white border border-[#DFE1E6] text-[#172B4D] rounded-tl-sm'
        }`}
      >
        {isUser ? message.content : renderMarkdown(message.content, isUser)}
      </div>
    </div>
  );
}
