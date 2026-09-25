'use client';

import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { useProjectMembers } from '@/features/projects/hooks';
import { Pagination } from '@/components/ui/Pagination';
import type { ProjectMember } from '@/features/projects/types';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';
import {
  AddMemberModal, EditRoleModal, RemoveMemberModal,
  EditProjectModal, TransferOwnershipModal, DeleteProjectModal,
} from './ProjectModals';
import { useProjectPermissions } from '@/features/permissions/hooks';

export function OverviewTab({ projectId }: { projectId: string }) {
  const { data: members } = useProjectMembers(projectId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
        <div className="font-semibold text-[#172B4D] mb-3">At a glance</div>
        <div className="flex justify-between py-2.5">
          <span className="text-[#6B778C] text-sm">Members</span>
          <span className="font-semibold text-[#172B4D]">{members?.total ?? '—'}</span>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
        <div className="font-semibold text-[#172B4D] mb-3">Members</div>
        {(members?.items ?? []).length === 0 ? (
          <p className="text-sm text-[#6B778C]">No members yet.</p>
        ) : (
          (members?.items ?? []).slice(0, 6).map((m) => (
            <div key={m.id} className="flex items-center gap-2 py-2 border-b border-[#F4F5F7] last:border-0">
              <UserAvatar user={m.user} size="xs" />
              <span className="text-[13px] font-medium text-[#172B4D] flex-1 truncate">{m.user.first_name} {m.user.last_name}</span>
              <span className="text-[11px] text-[#6B778C] capitalize">{m.role}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const MEMBERS_LIMIT = 20;

export function MembersTab({ projectId }: { projectId: string }) {
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useProjectMembers(projectId, { limit: MEMBERS_LIMIT, offset });
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ProjectMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ProjectMember | null>(null);
  const perms = useProjectPermissions(projectId);

  return (
    <div>
      {perms.canManageMembers && (
        <div className="flex justify-end mb-3">
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors">
            <Plus size={14} /> Add member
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
                  <td className="px-3.5 py-3 text-[13px] text-[#6B778C] capitalize">{m.role.replace('_', ' ')}</td>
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

      {addOpen && <AddMemberModal projectId={projectId} onClose={() => setAddOpen(false)} />}
      {editTarget && <EditRoleModal projectId={projectId} member={editTarget} onClose={() => setEditTarget(null)} />}
      {removeTarget && <RemoveMemberModal projectId={projectId} member={removeTarget} onClose={() => setRemoveTarget(null)} />}
    </div>
  );
}

export function SettingsTab({ projectId, name, projectKey, description }: {
  projectId: string; name: string; projectKey: string; description: string;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const perms = useProjectPermissions(projectId);

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      {perms.canEditProject && (
        <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
          <h3 className="text-[15px] font-semibold text-[#172B4D] mb-4">Project settings</h3>
          <div className="flex gap-3 mb-4">
            <div className="flex flex-col gap-1 flex-1">
              <label className="text-[13px] font-medium text-[#172B4D]">Project name</label>
              <input defaultValue={name} readOnly className="rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] bg-[#FAFBFC]" />
            </div>
            <div className="flex flex-col gap-1 w-24">
              <label className="text-[13px] font-medium text-[#172B4D]">Key</label>
              <input defaultValue={projectKey} readOnly className="rounded border border-[#DFE1E6] px-3 py-2 text-sm font-mono text-[#172B4D] bg-[#FAFBFC]" />
            </div>
          </div>
          <button onClick={() => setEditOpen(true)} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors">
            Edit project
          </button>
        </div>
      )}

      {perms.canTransferOwnership && (
        <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
          <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Transfer ownership</h3>
          <p className="text-[13px] text-[#6B778C] mb-4">Assign ownership of this project to another member.</p>
          <button onClick={() => setTransferOpen(true)} className="px-4 py-2 rounded border border-[#DFE1E6] text-sm font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors">
            Transfer ownership…
          </button>
        </div>
      )}

      {perms.canDeleteProject && (
        <div className="bg-white rounded-lg border border-[#FFEBE6] p-6">
          <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Danger zone</h3>
          <p className="text-[13px] text-[#6B778C] mb-4">Permanently deletes the project, all its tickets, sprints, and files.</p>
          <button onClick={() => setDeleteOpen(true)} className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] transition-colors">
            Delete project…
          </button>
        </div>
      )}

      {editOpen && <EditProjectModal projectId={projectId} name={name} description={description} onClose={() => setEditOpen(false)} />}
      {transferOpen && <TransferOwnershipModal projectId={projectId} onClose={() => setTransferOpen(false)} />}
      {deleteOpen && <DeleteProjectModal projectId={projectId} name={name} onClose={() => setDeleteOpen(false)} />}
    </div>
  );
}
