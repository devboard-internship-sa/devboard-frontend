import { keepPreviousData, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  listProjects, getProject, createProject, updateProject, deleteProject,
  listProjectMembers, addProjectMember, updateProjectMemberRole, removeProjectMember,
  transferProjectOwnership,
} from '../fetchers';
import type {
  AddProjectMemberPayload,
  CreateProjectPayload,
  TransferProjectOwnershipPayload,
  UpdateProjectMemberRolePayload,
  UpdateProjectPayload,
} from '../types';
// ProjectDetail is the shape returned by getProject (includes file_ids)

export function useProjects(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['projects', params],
    queryFn: () => listProjects(params?.limit, params?.offset),
    placeholderData: keepPreviousData,
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => getProject(projectId),
    enabled: !!projectId,
  });
}

export function useCreateProject(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProjectPayload) => createProject(teamId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['teams', teamId, 'projects'] });
      toast.success('Project created');
    },
    onError: () => toast.error('Failed to create project'),
  });
}

export function useUpdateProject(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProjectPayload) => updateProject(projectId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects', projectId] });
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project updated');
    },
    onError: () => toast.error('Failed to update project'),
  });
}

export function useDeleteProject(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
    },
    onError: () => toast.error('Failed to delete project'),
  });
}

export function useProjectMembers(projectId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['projects', projectId, 'members', params],
    queryFn: () => listProjectMembers(projectId, params?.limit, params?.offset),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });
}

export function useAddProjectMember(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AddProjectMemberPayload) => addProjectMember(projectId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects', projectId, 'members'] });
      toast.success('Member added');
    },
    onError: () => toast.error('Failed to add member'),
  });
}

export function useUpdateProjectMemberRole(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateProjectMemberRolePayload }) =>
      updateProjectMemberRole(projectId, userId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects', projectId, 'members'] });
      toast.success('Role updated');
    },
    onError: () => toast.error('Failed to update role'),
  });
}

export function useRemoveProjectMember(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeProjectMember(projectId, userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects', projectId, 'members'] });
      toast.success('Member removed');
    },
    onError: () => toast.error('Failed to remove member'),
  });
}

export function useTransferProjectOwnership(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TransferProjectOwnershipPayload) => transferProjectOwnership(projectId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects', projectId, 'members'] });
      qc.invalidateQueries({ queryKey: ['projects', projectId] });
      toast.success('Ownership transferred');
    },
    onError: () => toast.error('Failed to transfer ownership'),
  });
}
