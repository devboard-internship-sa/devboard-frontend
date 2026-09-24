export interface UserMinimal {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  profile_picture: string | null;
  deleted_at: string | null;
}

// Returned by GET /api/teams/ items
export interface TeamListItem {
  id: string;
  name: string;
  created_by: UserMinimal;
  created_at: string;
}

// Returned by GET /api/teams/{id}/
export interface TeamDetail extends TeamListItem {
  member_count: number;
  file_ids: string[];
}

// Returned by POST /api/teams/ and PUT /api/teams/{id}/
export interface TeamShort {
  id: string;
  name: string;
}

// role can be owner | admin | member from the model
export type TeamRole = 'owner' | 'admin' | 'member';

export interface TeamMember {
  id: string;
  user: UserMinimal;
  role: TeamRole;
  joined_at: string;
}

// Returned by GET /api/teams/{id}/projects/ items (ProjectListSerializer)
export interface TeamShortInfo {
  id: string;
  name: string;
}

export interface ProjectInTeam {
  id: string;
  name: string;
  key: string;
  description: string;
  team: TeamShortInfo;
  created_by: UserMinimal;
  created_at: string;
}

export interface PaginatedTeams {
  total: number;
  limit: number;
  offset: number;
  items: TeamListItem[];
}

export interface PaginatedMembers {
  total: number;
  limit: number;
  offset: number;
  items: TeamMember[];
}

export interface PaginatedProjects {
  total: number;
  limit: number;
  offset: number;
  items: ProjectInTeam[];
}

// Request payloads
export interface CreateTeamPayload {
  name: string;
}

export interface UpdateTeamPayload {
  name: string;
}

export interface InviteMemberPayload {
  email: string;
  role: 'admin' | 'member';
}

export interface UpdateMemberRolePayload {
  role: 'admin' | 'member';
}

export interface TransferOwnershipPayload {
  new_owner_id: string;
  role: 'admin' | 'member';
}
