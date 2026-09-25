export interface Notification {
  id: string;
  user_id: string;
  event_type: string;
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface PaginatedNotifications {
  items: Notification[];
  total: number;
  limit: number;
  offset: number;
}

export interface UnreadCount {
  unread_count: number;
}
