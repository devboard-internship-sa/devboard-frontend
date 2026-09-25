import {
  MessageCircle,
  UserPlus,
  AlertCircle,
  CheckCircle,
  GitMerge,
  Bell,
  Tag,
  Trash2,
} from 'lucide-react';

interface IconEntry {
  icon: React.ElementType;
  color: string;
}

const MAP: Record<string, IconEntry> = {
  'ticket.created':       { icon: AlertCircle,    color: '#0052CC' },
  'ticket.updated':       { icon: AlertCircle,    color: '#FF8B00' },
  'ticket.deleted':       { icon: Trash2,         color: '#BF2600' },
  'ticket.assigned':      { icon: UserPlus,       color: '#0052CC' },
  'ticket.bulk_updated':  { icon: AlertCircle,    color: '#FF8B00' },
  'comment.created':      { icon: MessageCircle,  color: '#6B778C' },
  'comment.mentioned':    { icon: MessageCircle,  color: '#5B6AF0' },
  'sprint.created':       { icon: GitMerge,       color: '#006644' },
  'sprint.started':       { icon: GitMerge,       color: '#006644' },
  'sprint.completed':     { icon: CheckCircle,    color: '#006644' },
  'sprint.deleted':       { icon: GitMerge,       color: '#BF2600' },
  'project.member_added': { icon: UserPlus,       color: '#0052CC' },
  'team.member_added':    { icon: UserPlus,       color: '#0052CC' },
  'label.added':          { icon: Tag,            color: '#6B778C' },
  'label.removed':        { icon: Tag,            color: '#6B778C' },
};

export function KindIcon({ eventType, size = 14 }: { eventType: string; size?: number }) {
  const entry = MAP[eventType] ?? { icon: Bell, color: '#6B778C' };
  const Icon = entry.icon;
  return <Icon size={size} color={entry.color} />;
}
