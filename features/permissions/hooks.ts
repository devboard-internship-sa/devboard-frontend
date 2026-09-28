'use client';

import { useCurrentUser } from '@/features/auth/hooks';
import { useTeamMembers } from '@/features/teams/hooks';
import { useProjectMembers, useProject } from '@/features/projects/hooks';
import type { TeamRole } from '@/features/teams/types';
import type { ProjectRole } from '@/features/projects/types';

export interface TeamPermissions {
  role: TeamRole | null;
  isLoading: boolean;
  canManageMembers: boolean;
  canEditTeam: boolean;
  canDeleteTeam: boolean;
  canTransferOwnership: boolean;
}

export interface ProjectPermissions {
  role: ProjectRole | null;
  isLoading: boolean;
  canManageMembers: boolean;
  canEditProject: boolean;
  canDeleteProject: boolean;
  canTransferOwnership: boolean;
  canManageSprints: boolean;
  canManageTickets: boolean;
  canManageLabels: boolean;
  canModerateComments: boolean;
}

// While loading, show non-destructive actions optimistically (prevents UI flicker)
// but keep irreversible destructive actions hidden until the real role is confirmed.
const LOADING_TEAM: Omit<TeamPermissions, 'role' | 'isLoading'> = {
  canManageMembers: true,
  canEditTeam: true,
  canDeleteTeam: false,
  canTransferOwnership: false,
};

const LOADING_PROJECT: Omit<ProjectPermissions, 'role' | 'isLoading'> = {
  canManageMembers: true,
  canEditProject: true,
  canDeleteProject: false,
  canTransferOwnership: false,
  canManageSprints: true,
  canManageTickets: true,
  canManageLabels: true,
  canModerateComments: true,
};

function teamPerms(role: TeamRole | null): Omit<TeamPermissions, 'role' | 'isLoading'> {
  return {
    canManageMembers: role === 'owner' || role === 'admin',
    canEditTeam: role === 'owner' || role === 'admin',
    canDeleteTeam: role === 'owner',
    canTransferOwnership: role === 'owner',
  };
}

function projectPerms(role: ProjectRole | null): Omit<ProjectPermissions, 'role' | 'isLoading'> {
  return {
    canManageMembers: role === 'owner' || role === 'project_admin',
    canEditProject: role === 'owner' || role === 'project_admin',
    canDeleteProject: role === 'owner',
    canTransferOwnership: role === 'owner',
    canManageSprints: role === 'owner' || role === 'project_admin',
    canManageTickets: role === 'owner' || role === 'project_admin' || role === 'contributor',
    canManageLabels: role === 'owner' || role === 'project_admin' || role === 'contributor',
    canModerateComments: role === 'owner' || role === 'project_admin',
  };
}

const PROJ_RANK: Record<ProjectRole, number> = { owner: 4, project_admin: 3, contributor: 2, viewer: 1 };

function elevateProjectRole(
  explicit: ProjectRole | null,
  teamRole: TeamRole | null,
): ProjectRole | null {
  const teamGrant: Partial<Record<TeamRole, ProjectRole>> = { owner: 'owner', admin: 'project_admin' };
  const fromTeam = teamRole ? teamGrant[teamRole] : undefined;
  if (!fromTeam) return explicit;
  if (!explicit) return fromTeam;
  return PROJ_RANK[explicit] >= PROJ_RANK[fromTeam] ? explicit : fromTeam;
}

export function useTeamPermissions(teamId: string): TeamPermissions {
  const currentUser = useCurrentUser();
  const { data: membersData, isLoading } = useTeamMembers(teamId);

  if (!currentUser || isLoading) {
    return { role: null, isLoading: true, ...LOADING_TEAM };
  }
  if (currentUser.global_role === 'super_admin') {
    return { role: 'owner', isLoading: false, ...teamPerms('owner') };
  }

  const me = membersData?.items.find(m => m.user.id === currentUser.id);
  const role = me?.role ?? null;
  return { role, isLoading: false, ...teamPerms(role) };
}

export function useProjectPermissions(projectId: string): ProjectPermissions {
  const currentUser = useCurrentUser();
  const { data: projectData, isLoading: projectLoading } = useProject(projectId);
  const teamId = projectData?.team?.id ?? '';
  const { data: projMembers, isLoading: projLoading } = useProjectMembers(projectId);
  const { data: teamMembers, isLoading: teamLoading } = useTeamMembers(teamId);

  const isLoading = !currentUser || projectLoading || projLoading || (!!teamId && teamLoading);

  if (isLoading) {
    return { role: null, isLoading: true, ...LOADING_PROJECT };
  }
  if (currentUser!.global_role === 'super_admin') {
    return { role: 'owner', isLoading: false, ...projectPerms('owner') };
  }

  const projectRole = projMembers?.items.find(m => m.user.id === currentUser!.id)?.role ?? null;
  const teamRole = teamMembers?.items.find(m => m.user.id === currentUser!.id)?.role ?? null;
  const effectiveRole = elevateProjectRole(projectRole, teamRole);

  return { role: effectiveRole, isLoading: false, ...projectPerms(effectiveRole) };
}
