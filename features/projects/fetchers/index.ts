import { api } from '@/lib/axios';
import type {
  AddProjectMemberPayload,
  CreateProjectPayload,
  PaginatedProjectMembers,
  PaginatedProjects,
  Project,
  ProjectDetail,
  ProjectShort,
  TransferProjectOwnershipPayload,
  UpdateProjectMemberRolePayload,
  UpdateProjectPayload,
} from '../types';

export async function listProjects(limit = 100, offset = 0): Promise<PaginatedProjects> {
  const res = await api.get<PaginatedProjects>('/projects/', { params: { limit, offset } });
  return res.data;
}

export async function getProject(projectId: string): Promise<ProjectDetail> {
  const res = await api.get<ProjectDetail>(`/projects/${projectId}/`);
  return res.data;
}

// Returns ProjectShortInfoSerializer { id, name, key, description }
export async function createProject(teamId: string, data: CreateProjectPayload): Promise<ProjectShort> {
  const res = await api.post<ProjectShort>(`/teams/${teamId}/projects/`, data);
  return res.data;
}

// PUT only accepts name + description; returns ProjectShortInfoSerializer
export async function updateProject(projectId: string, data: UpdateProjectPayload): Promise<ProjectShort> {
  const res = await api.put<ProjectShort>(`/projects/${projectId}/`, data);
  return res.data;
}

export async function deleteProject(projectId: string): Promise<void> {
  await api.delete(`/projects/${projectId}/`);
}

export async function listProjectMembers(projectId: string, limit = 100, offset = 0): Promise<PaginatedProjectMembers> {
  const res = await api.get<PaginatedProjectMembers>(`/projects/${projectId}/members/`, { params: { limit, offset } });
  return res.data;
}

export async function addProjectMember(projectId: string, data: AddProjectMemberPayload): Promise<void> {
  await api.post(`/projects/${projectId}/members/`, data);
}

export async function updateProjectMemberRole(projectId: string, userId: string, data: UpdateProjectMemberRolePayload): Promise<void> {
  await api.put(`/projects/${projectId}/members/${userId}/`, data);
}

export async function removeProjectMember(projectId: string, userId: string): Promise<void> {
  await api.delete(`/projects/${projectId}/members/${userId}/`);
}

export async function transferProjectOwnership(projectId: string, data: TransferProjectOwnershipPayload): Promise<void> {
  await api.post(`/projects/${projectId}/transfer-ownership/`, data);
}
