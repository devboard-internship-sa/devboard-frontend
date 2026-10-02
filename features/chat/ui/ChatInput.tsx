import { type RefObject } from 'react';
import { Send } from 'lucide-react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  isPending: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
}

export function ChatInput({ value, onChange, onSubmit, isPending, textareaRef }: Props) {
  return (
    <div className="px-4 py-3 border-t border-[#DFE1E6]">
      <div className="flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder="Ask about this project…"
          rows={2}
          className="flex-1 rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] placeholder:text-[#A5ADBA] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none transition-colors"
        />
        <button
          onClick={onSubmit}
          disabled={!value.trim() || isPending}
          className="p-2 rounded bg-[#5B6AF0] text-white hover:bg-[#4A59DF] disabled:opacity-50 transition-colors shrink-0"
        >
          <Send size={14} />
        </button>
      </div>
      <p className="text-[11px] text-[#A5ADBA] mt-1.5">↵ to send · Shift+↵ for new line</p>
    </div>
  );
}
