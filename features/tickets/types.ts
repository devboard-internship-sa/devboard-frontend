import type { UserMinimal } from '@/features/teams/types';

// Labels as returned by LabelMinimalSerializer (no project field)
export interface LabelMinimal {
  id: string;
  name: string;
  color: string;
}

export type TicketType     = 'epic' | 'story' | 'task' | 'bug' | 'subtask';
export type TicketStatus   = 'to_do' | 'in_progress' | 'done';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export const FIBONACCI_POINTS = [1, 2, 3, 5, 8, 13, 21] as const;

export const TICKET_TYPE_LABELS: Record<TicketType, string> = {
  epic: 'Epic', story: 'Story', task: 'Task', bug: 'Bug', subtask: 'Sub-task',
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  to_do: 'To Do', in_progress: 'In Progress', done: 'Done',
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent',
};

export interface SprintMinimal {
  id: string;
  name: string;
  status: string;
}

export interface TicketProjectShort {
  id: string;
  name: string;
  key: string;
  description: string;
}

export interface Ticket {
  id: string;
  project: TicketProjectShort;
  number: number;
  type: TicketType;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  story_points: number | null;
  sprint: SprintMinimal | null;
  labels: LabelMinimal[];
  assignee: UserMinimal | null;
  created_by: UserMinimal | null;
  parent: string | null;
  file_ids: string[];
  updated_at: string;
  closed_at: string | null;
}

export interface PaginatedTickets {
  items: Ticket[];
  total: number;
  limit: number;
  offset: number;
}

// Shape returned by TicketMinimalSerializer (children endpoint)
export interface TicketMinimal {
  id: string;
  number: number;
  type: TicketType;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  story_points: number | null;
  labels: LabelMinimal[];
  assignee: UserMinimal | null;
  parent_id: string | null;
  file_ids: string[];
}

export interface PaginatedTicketMinimal {
  items: TicketMinimal[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateTicketPayload {
  type: TicketType;
  title: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  story_points?: number | null;
  label_ids?: string[];
  assignee_id?: string | null;
  sprint_id?: string | null;
  parent_id?: string | null;
}

export type UpdateTicketPayload = Partial<CreateTicketPayload>;

export interface TicketFilters {
  type?: TicketType | '';
  status?: TicketStatus | '';
  priority?: TicketPriority | '';
  assignee_id?: string;
  sprint_id?: string;
  search?: string;
  limit?: number;
  offset?: number;
}
