export type ChannelProvider = 'discord' | 'slack';
export type ChannelEvent   = 'sprint.started' | 'sprint.completed' | 'ticket.assigned';
export type WebhookProvider = 'github' | 'gitlab';

export interface Channel {
  id: string;
  project_id: string;
  team_id: string | null;
  name: string;
  provider: ChannelProvider;
  webhook_url: string | null;
  config: Record<string, unknown>;
  events: ChannelEvent[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedChannels {
  items: Channel[];
  total: number;
  limit: number;
  offset: number;
}

export interface ChannelCreatePayload {
  name: string;
  provider: ChannelProvider;
  webhook_url?: string;
  events: ChannelEvent[];
  is_active: boolean;
}

export interface ChannelUpdatePayload {
  name?: string;
  provider?: ChannelProvider;
  webhook_url?: string | null;
  events?: ChannelEvent[];
  is_active?: boolean;
}

export interface InboundWebhook {
  id: string;
  project_id: string;
  team_id: string;
  provider: WebhookProvider;
  is_active: boolean;
  created_at: string;
  secret_token: string | null;
  webhook_url: string | null;
}

export interface PaginatedWebhooks {
  items: InboundWebhook[];
  total: number;
  limit: number;
  offset: number;
}

export interface WebhookCreatePayload {
  provider: WebhookProvider;
}

export interface WebhookUpdatePayload {
  is_active?: boolean;
  regenerate_secret?: boolean;
}
