export type SprintStatus = 'planned' | 'active' | 'completed';

export interface SprintProject { id: string; name: string; key: string; description: string; }
export interface SprintUser { id: string; first_name: string; last_name: string; email: string; }

export interface Sprint {
  id: string;
  project?: SprintProject;
  name: string;
  goal: string;
  start_date: string | null;
  end_date: string | null;
  status: SprintStatus;
  created_by?: SprintUser;
}

export interface PaginatedSprints {
  items: Sprint[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateSprintPayload {
  name: string;
  goal?: string;
  start_date?: string | null;
  end_date?: string | null;
}
export type UpdateSprintPayload = Partial<CreateSprintPayload>;
