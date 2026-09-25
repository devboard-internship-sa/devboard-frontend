const DOT_COLOR: Record<string, string> = {
  'ticket':  'bg-[#5B6AF0]',
  'comment': 'bg-[#0052CC]',
  'sprint':  'bg-[#FF8B00]',
  'label':   'bg-[#00875A]',
  'project': 'bg-[#6554C0]',
  'git':     'bg-[#6B778C]',
};

function getDotColor(eventType: string): string {
  const prefix = eventType.split('.')[0];
  if (eventType === 'ticket.deleted') return 'bg-[#BF2600]';
  if (eventType === 'sprint.completed') return 'bg-[#006644]';
  return DOT_COLOR[prefix] ?? 'bg-[#C1C7D0]';
}

export function ActivityEventDot({ eventType }: { eventType: string }) {
  return (
    <span className={`shrink-0 h-1.5 w-1.5 rounded-full ${getDotColor(eventType)}`} />
  );
}

// Keep the old icon export for any other consumer
export { ActivityEventDot as ActivityEventIcon };
