export interface Label {
  id: string;
  project: { id: string; name: string; key: string; description: string };
  name: string;
  color: string;
}

export interface PaginatedLabels {
  items: Label[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateLabelPayload {
  name: string;
  color?: string;
}

export interface UpdateLabelPayload {
  name?: string;
  color?: string;
}
