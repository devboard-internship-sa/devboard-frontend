import type { UserMinimal } from '@/features/teams/types';

export interface Comment {
  id: string;
  ticket_id: string;
  author: UserMinimal;
  content: string;
  file_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedComments {
  items: Comment[];
  total: number;
  limit: number;
  offset: number;
}
