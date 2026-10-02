interface Props {
  onSuggest: (text: string) => void;
}

const SUGGESTIONS = [
  'Summarize this project',
  'Show velocity for the last sprint',
  'Who is the most active this week?',
  'What tickets are in progress?',
  'Show burndown for current sprint',
  'List open bugs',
];

export function PromptSuggestions({ onSuggest }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5 pb-2">
      {SUGGESTIONS.map(s => (
        <button
          key={s}
          onClick={() => onSuggest(s)}
          className="px-2.5 py-1 rounded-full border border-[#DFE1E6] text-[12px] text-[#5B6AF0] bg-white hover:bg-[#5B6AF0] hover:text-white hover:border-[#5B6AF0] transition-colors"
        >
          {s}
        </button>
      ))}
    </div>
  );
}
