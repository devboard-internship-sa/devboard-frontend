'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Loader2 } from 'lucide-react';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';
import { useTeamMembers, useTeamProjects } from '@/features/teams/hooks';
import { Pagination } from '@/components/ui/Pagination';
import type { TeamMember, ProjectInTeam } from '@/features/teams/types';
import {
  EditTeamModal, InviteMemberModal, EditRoleModal,
  RemoveMemberModal, TransferOwnershipModal, DeleteTeamModal,
} from './TeamModals';
import { useTeamPermissions } from '@/features/permissions/hooks';

export function OverviewTab({ teamId, memberCount }: { teamId: string; memberCount: number }) {
  const { data: projects } = useTeamProjects(teamId);
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
        <div className="font-semibold text-[#172B4D] mb-3">At a glance</div>
        {[
          { label: 'Members', value: memberCount },
          { label: 'Projects', value: projects?.total ?? '—' },
        ].map((s, i) => (
          <div key={s.label} className={`flex justify-between py-2.5 ${i === 0 ? 'border-b border-[#F4F5F7]' : ''}`}>
            <span className="text-[#6B778C] text-sm">{s.label}</span>
            <span className="font-semibold text-[#172B4D]">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
        <div className="font-semibold text-[#172B4D] mb-3">Projects</div>
        {(projects?.items ?? []).length === 0 ? (
          <p className="text-sm text-[#6B778C]">No projects yet.</p>
        ) : (
          (projects?.items ?? []).map((p) => (
            <div key={p.id} onClick={() => router.push(`/app/projects/${p.id}`)} className="flex items-center gap-2 py-2 border-b border-[#F4F5F7] last:border-0 cursor-pointer hover:bg-[#F4F5F7] -mx-2 px-2 rounded">
              <span className="bg-[#DEEBFF] text-[#0052CC] rounded px-1.5 py-0.5 text-[10px] font-bold">{p.key}</span>
              <span className="flex-1 text-[13px] font-medium text-[#172B4D] truncate">{p.name}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const MEMBERS_LIMIT = 20;

export function MembersTab({ teamId }: { teamId: string }) {
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useTeamMembers(teamId, { limit: MEMBERS_LIMIT, offset });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<TeamMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null);
  const perms = useTeamPermissions(teamId);

  return (
    <div>
      {perms.canManageMembers && (
        <div className="flex justify-end mb-3">
          <button onClick={() => setInviteOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors">
            <Plus size={14} /> Invite member
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-[#DFE1E6] overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-[#5B6AF0]" /></div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
                {['Name', 'Email', 'Role', ''].map((h) => (
                  <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#6B778C]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data?.items ?? []).map((m) => (
                <tr key={m.id} className="border-b border-[#DFE1E6] last:border-0">
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <UserAvatar user={m.user} size="sm" />
                      <span className="font-medium text-[13px] text-[#172B4D]">{m.user.first_name} {m.user.last_name}</span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 text-[13px] text-[#6B778C]">{m.user.email}</td>
                  <td className="px-3.5 py-3 text-[13px] text-[#6B778C] capitalize">{m.role}</td>
                  <td className="px-3.5 py-3">
                    {perms.canManageMembers && (
                      <div className="flex gap-1.5">
                        <button onClick={() => setEditTarget(m)} className="px-2.5 py-1 rounded border border-[#DFE1E6] text-[12px] text-[#172B4D] hover:bg-[#F4F5F7] transition-colors">Edit role</button>
                        <button onClick={() => setRemoveTarget(m)} className="px-2.5 py-1 rounded border border-[#FFEBE6] text-[12px] text-[#BF2600] hover:bg-[#FFEBE6] transition-colors">Remove</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.total > MEMBERS_LIMIT && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[12px] text-[#6B778C]">
            {offset + 1}–{Math.min(offset + MEMBERS_LIMIT, data.total)} of {data.total} members
          </span>
          <Pagination
            page={Math.floor(offset / MEMBERS_LIMIT) + 1}
            totalPages={Math.ceil(data.total / MEMBERS_LIMIT)}
            goToPage={(p) => setOffset((p - 1) * MEMBERS_LIMIT)}
          />
        </div>
      )}

      {inviteOpen && <InviteMemberModal teamId={teamId} onClose={() => setInviteOpen(false)} />}
      {editTarget && <EditRoleModal teamId={teamId} member={editTarget} onClose={() => setEditTarget(null)} />}
      {removeTarget && <RemoveMemberModal teamId={teamId} member={removeTarget} onClose={() => setRemoveTarget(null)} />}
    </div>
  );
}

const PROJECTS_LIMIT = 20;

export function ProjectsTab({ teamId }: { teamId: string }) {
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useTeamProjects(teamId, { limit: PROJECTS_LIMIT, offset });
  const router = useRouter();

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-[#5B6AF0]" /></div>;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data?.items ?? []).map((p: ProjectInTeam) => (
          <div key={p.id} onClick={() => router.push(`/app/projects/${p.id}`)} className="bg-white rounded-lg border border-[#DFE1E6] p-4 cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#DEEBFF] text-[#0052CC] rounded px-1.5 py-0.5 text-[11px] font-bold">{p.key}</span>
              <span className="font-semibold text-[#172B4D] text-[13px] truncate">{p.name}</span>
            </div>
            <p className="text-[13px] text-[#6B778C] line-clamp-2">{p.description}</p>
          </div>
        ))}
        {(data?.items ?? []).length === 0 && (
          <p className="text-sm text-[#6B778C] col-span-full">No projects in this team yet.</p>
        )}
      </div>

      {data && data.total > PROJECTS_LIMIT && (
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#6B778C]">
            {offset + 1}–{Math.min(offset + PROJECTS_LIMIT, data.total)} of {data.total} projects
          </span>
          <Pagination
            page={Math.floor(offset / PROJECTS_LIMIT) + 1}
            totalPages={Math.ceil(data.total / PROJECTS_LIMIT)}
            goToPage={(p) => setOffset((p - 1) * PROJECTS_LIMIT)}
          />
        </div>
      )}
    </div>
  );
}

export function SettingsTab({ teamId, name }: { teamId: string; name: string }) {
  const [editOpen, setEditOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const perms = useTeamPermissions(teamId);

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      {perms.canEditTeam && (
        <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
          <h3 className="text-[15px] font-semibold text-[#172B4D] mb-4">Team settings</h3>
          <div className="flex flex-col gap-1 mb-4">
            <label className="text-[13px] font-medium text-[#172B4D]">Team name</label>
            <input defaultValue={name} readOnly className="rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] bg-[#FAFBFC]" />
          </div>
          <button onClick={() => setEditOpen(true)} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors">
            Edit team
          </button>
        </div>
      )}

      {perms.canTransferOwnership && (
        <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
          <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Transfer ownership</h3>
          <p className="text-[13px] text-[#6B778C] mb-4">Assign ownership of this team to another member.</p>
          <button onClick={() => setTransferOpen(true)} className="px-4 py-2 rounded border border-[#DFE1E6] text-sm font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors">
            Transfer ownership…
          </button>
        </div>
      )}

      {perms.canDeleteTeam && (
        <div className="bg-white rounded-lg border border-[#FFEBE6] p-6">
          <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Danger zone</h3>
          <p className="text-[13px] text-[#6B778C] mb-4">Permanently deletes the team and all associated data.</p>
          <button onClick={() => setDeleteOpen(true)} className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] transition-colors">
            Delete team…
          </button>
        </div>
      )}

      {editOpen && <EditTeamModal teamId={teamId} name={name} onClose={() => setEditOpen(false)} />}
      {transferOpen && <TransferOwnershipModal teamId={teamId} onClose={() => setTransferOpen(false)} />}
      {deleteOpen && <DeleteTeamModal teamId={teamId} name={name} onClose={() => setDeleteOpen(false)} />}
    </div>
  );
}
