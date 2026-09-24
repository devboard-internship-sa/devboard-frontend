export type SprintStatus = 'planned' | 'active' | 'completed';

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  start_date: string | null;
  end_date: string | null;
  status: SprintStatus;
}

export interface PaginatedSprints {
  items: Sprint[];
  total: number;
  limit: number;
  offset: number;
}
