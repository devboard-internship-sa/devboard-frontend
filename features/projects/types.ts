import type { UserMinimal } from '@/features/teams/types';

export interface ProjectTeam {
  id: string;
  name: string;
}

// Returned by GET /api/projects/ and GET /api/teams/{id}/projects/ items
export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  team: ProjectTeam;
  created_by: UserMinimal;
  created_at: string;
}

// Returned by GET /api/projects/{id}/
export interface ProjectDetail extends Project {
  file_ids: string[];
}

// Returned by POST /api/teams/{id}/projects/ and PUT /api/projects/{id}/
export interface ProjectShort {
  id: string;
  name: string;
  key: string;
  description: string;
}

// owner is set only by transfer-ownership, never assignable directly
export type ProjectRole = 'owner' | 'project_admin' | 'contributor' | 'viewer';
export type AssignableProjectRole = 'project_admin' | 'contributor' | 'viewer';

export interface ProjectMember {
  id: string;
  user: UserMinimal;
  role: ProjectRole;
  assigned_at: string;
}

export interface PaginatedProjects {
  total: number;
  limit: number;
  offset: number;
  items: Project[];
}

export interface PaginatedProjectMembers {
  total: number;
  limit: number;
  offset: number;
  items: ProjectMember[];
}

// Request payloads
export interface CreateProjectPayload {
  name: string;
  key: string;
  description?: string;
}

// PUT only accepts name + description (key is not updatable)
export interface UpdateProjectPayload {
  name: string;
  description?: string;
}

export interface AddProjectMemberPayload {
  email: string;
  role: AssignableProjectRole;
}

export interface UpdateProjectMemberRolePayload {
  role: AssignableProjectRole;
}

export interface TransferProjectOwnershipPayload {
  new_owner_id: string;
  role: AssignableProjectRole;
}
