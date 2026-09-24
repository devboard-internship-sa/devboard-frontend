import { api } from '@/lib/axios';
import type {
  CreateTeamPayload,
  InviteMemberPayload,
  PaginatedMembers,
  PaginatedProjects,
  PaginatedTeams,
  TeamDetail,
  TeamShort,
  TransferOwnershipPayload,
  UpdateMemberRolePayload,
  UpdateTeamPayload,
} from '../types';

export async function listTeams(limit = 100, offset = 0): Promise<PaginatedTeams> {
  const res = await api.get<PaginatedTeams>('/teams/', { params: { limit, offset } });
  return res.data;
}

export async function getTeam(teamId: string): Promise<TeamDetail> {
  const res = await api.get<TeamDetail>(`/teams/${teamId}/`);
  return res.data;
}

// Returns { id, name } only
export async function createTeam(data: CreateTeamPayload): Promise<TeamShort> {
  const res = await api.post<TeamShort>('/teams/', data);
  return res.data;
}

// Returns { id, name } only
export async function updateTeam(teamId: string, data: UpdateTeamPayload): Promise<TeamShort> {
  const res = await api.put<TeamShort>(`/teams/${teamId}/`, data);
  return res.data;
}

export async function deleteTeam(teamId: string): Promise<void> {
  await api.delete(`/teams/${teamId}/`);
}

export async function listMembers(teamId: string, limit = 100, offset = 0): Promise<PaginatedMembers> {
  const res = await api.get<PaginatedMembers>(`/teams/${teamId}/members/`, { params: { limit, offset } });
  return res.data;
}

export async function inviteMember(teamId: string, data: InviteMemberPayload): Promise<void> {
  await api.post(`/teams/${teamId}/members/`, data);
}

export async function updateMemberRole(teamId: string, userId: string, data: UpdateMemberRolePayload): Promise<void> {
  await api.put(`/teams/${teamId}/members/${userId}/`, data);
}

export async function removeMember(teamId: string, userId: string): Promise<void> {
  await api.delete(`/teams/${teamId}/members/${userId}/`);
}

export async function transferOwnership(teamId: string, data: TransferOwnershipPayload): Promise<void> {
  await api.post(`/teams/${teamId}/transfer-ownership/`, data);
}

export async function listTeamProjects(teamId: string, limit = 100, offset = 0): Promise<PaginatedProjects> {
  const res = await api.get<PaginatedProjects>(`/teams/${teamId}/projects/`, { params: { limit, offset } });
  return res.data;
}
