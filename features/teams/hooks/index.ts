'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type {
  CreateTeamPayload,
  InviteMemberPayload,
  TransferOwnershipPayload,
  UpdateMemberRolePayload,
  UpdateTeamPayload,
} from '../types';

function apiError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const data = (err as { response?: { data?: unknown } }).response?.data;
    if (typeof data === 'string') return data;
    if (data && typeof data === 'object') {
      const first = Object.values(data as Record<string, unknown>)[0];
      if (Array.isArray(first)) return first[0] as string;
      if (typeof first === 'string') return first;
    }
  }
  return fallback;
}

export function useTeams(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['teams', params],
    queryFn: () => fetchers.listTeams(params?.limit, params?.offset),
    placeholderData: keepPreviousData,
  });
}

export function useTeam(teamId: string) {
  return useQuery({
    queryKey: ['team', teamId],
    queryFn: () => fetchers.getTeam(teamId),
    enabled: !!teamId,
  });
}

export function useTeamMembers(teamId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['team-members', teamId, params],
    queryFn: () => fetchers.listMembers(teamId, params?.limit, params?.offset),
    enabled: !!teamId,
    placeholderData: keepPreviousData,
  });
}

export function useTeamProjects(teamId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['team-projects', teamId, params],
    queryFn: () => fetchers.listTeamProjects(teamId, params?.limit, params?.offset),
    enabled: !!teamId,
    placeholderData: keepPreviousData,
  });
}

export function useCreateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTeamPayload) => fetchers.createTeam(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Team created.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not create team.')),
  });
}

export function useUpdateTeam(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateTeamPayload) => fetchers.updateTeam(teamId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team', teamId] });
      qc.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Team updated.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not update team.')),
  });
}

export function useDeleteTeam(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => fetchers.deleteTeam(teamId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Team deleted.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not delete team.')),
  });
}

export function useInviteMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: InviteMemberPayload) => fetchers.inviteMember(teamId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team-members', teamId] });
      qc.invalidateQueries({ queryKey: ['team', teamId] });
      toast.success('Member invited.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not invite member.')),
  });
}

export function useUpdateMemberRole(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateMemberRolePayload }) =>
      fetchers.updateMemberRole(teamId, userId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team-members', teamId] });
      toast.success('Role updated.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not update role.')),
  });
}

export function useRemoveMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => fetchers.removeMember(teamId, userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team-members', teamId] });
      qc.invalidateQueries({ queryKey: ['team', teamId] });
      toast.success('Member removed.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not remove member.')),
  });
}

export function useTransferOwnership(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TransferOwnershipPayload) => fetchers.transferOwnership(teamId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team', teamId] });
      qc.invalidateQueries({ queryKey: ['team-members', teamId] });
      toast.success('Ownership transferred.');
    },
    onError: (err) => toast.error(apiError(err, 'Could not transfer ownership.')),
  });
}
