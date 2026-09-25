import type { ChannelEvent, ChannelProvider, WebhookProvider } from '../types';

export const CHANNEL_PROVIDERS: { value: ChannelProvider; label: string; icon: string }[] = [
  { value: 'discord', label: 'Discord', icon: '🎮' },
  { value: 'slack',   label: 'Slack',   icon: '💬' },
];

export const CHANNEL_EVENTS: { value: ChannelEvent; label: string }[] = [
  { value: 'sprint.started',   label: 'Sprint started'   },
  { value: 'sprint.completed', label: 'Sprint completed' },
  { value: 'ticket.assigned',  label: 'Ticket assigned'  },
];

export const WEBHOOK_PROVIDERS: { value: WebhookProvider; label: string; icon: string }[] = [
  { value: 'github', label: 'GitHub', icon: '🐙' },
  { value: 'gitlab', label: 'GitLab', icon: '🦊' },
];
