// --- Summary ---
export interface DailySummaryItem {
  todo_count: number;
  in_progress_count: number;
  done_count: number;
  points_completed: number;
  snapshot_date: string;
}

// --- Burndown ---
export interface BurndownPoint {
  date: string;
  remaining_points: number | null;
  ideal_points: number;
}

export interface BurndownReport {
  project_id: string;
  sprint_id: string;
  sprint_name: string;
  status: string;
  total_points: number;
  start_date: string;
  end_date: string;
  data: BurndownPoint[];
}

// --- Velocity ---
export interface VelocityItem {
  sprint_id: string;
  sprint_name: string;
  completed_points: number;
}

export interface PaginatedVelocityReport {
  items: VelocityItem[];
  total: number;
  limit: number;
  offset: number;
}

// --- Activity ---
export interface DailyUserActivityItem {
  date: string;
  tickets_created: number;
  tickets_completed: number;
  comments_added: number;
}

export interface UserActivityTotals {
  user_id: string;
  tickets_created: number;
  tickets_completed: number;
  comments_added: number;
  daily_breakdown: DailyUserActivityItem[] | null;
}

export interface ActivityReport {
  project_id: string;
  since: string;
  until: string;
  users: UserActivityTotals[];
}
