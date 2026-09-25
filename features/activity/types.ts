export interface ActivityFeedItem {
  id: string;
  event_type: string;
  actor_id: string | null;
  title: string;
  body: string;
  ticket_ids: string[];
  ticket_keys: string[];
  occurred_at: string;
  payload: Record<string, unknown> | null;
}

export interface PaginatedActivityFeed {
  project_id: string;
  total: number;
  limit: number;
  skip: number;
  items: ActivityFeedItem[];
}

export interface TicketActivityItem {
  id: string;
  event_type: string;
  actor_id: string | null;
  title: string;
  body: string;
  occurred_at: string;
  external_url: string | null;
  payload: Record<string, unknown> | null;
}

export interface PaginatedTicketActivity {
  ticket_id: string;
  ticket_key: string;
  total: number;
  limit: number;
  skip: number;
  items: TicketActivityItem[];
}
