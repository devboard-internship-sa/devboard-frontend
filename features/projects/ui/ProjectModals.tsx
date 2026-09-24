'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/Modal';
import {
  useUpdateProject, useDeleteProject,
  useAddProjectMember, useUpdateProjectMemberRole,
  useRemoveProjectMember, useTransferProjectOwnership,
  useProjectMembers,
} from '@/features/projects/hooks';
import type { ProjectMember, AssignableProjectRole } from '@/features/projects/types';

export function RoleSelect({ value, onChange }: { value: AssignableProjectRole; onChange: (r: AssignableProjectRole) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as AssignableProjectRole)} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]">
      <option value="viewer">Viewer</option>
      <option value="contributor">Contributor</option>
      <option value="project_admin">Project Admin</option>
    </select>
  );
}

export function EditProjectModal({ projectId, name, description, onClose }: {
  projectId: string; name: string; description: string; onClose: () => void;
}) {
  const [nameVal, setNameVal] = useState(name);
  const [descVal, setDescVal] = useState(description);
  const { mutate: update, isPending } = useUpdateProject(projectId);

  return (
    <Modal title="Edit project" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); update({ name: nameVal.trim(), description: descVal.trim() }, { onSuccess: onClose }); }} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Project name</label>
          <input value={nameVal} onChange={(e) => setNameVal(e.target.value)} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]" autoFocus />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Description</label>
          <textarea value={descVal} onChange={(e) => setDescVal(e.target.value)} rows={3} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none" />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7]">Cancel</button>
          <button type="submit" disabled={isPending || !nameVal.trim()} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60">
            {isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function AddMemberModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AssignableProjectRole>('viewer');
  const { mutate: add, isPending } = useAddProjectMember(projectId);
  return (
    <Modal title="Add member" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); add({ email: email.trim(), role }, { onSuccess: onClose }); }} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]" autoFocus />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Role</label>
          <RoleSelect value={role} onChange={setRole} />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7]">Cancel</button>
          <button type="submit" disabled={isPending || !email.trim()} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60">
            {isPending ? 'Adding…' : 'Add member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function EditRoleModal({ projectId, member, onClose }: { projectId: string; member: ProjectMember; onClose: () => void }) {
  const safeRole: AssignableProjectRole = member.role === 'owner' ? 'project_admin' : member.role;
  const [role, setRole] = useState<AssignableProjectRole>(safeRole);
  const { mutate: update, isPending } = useUpdateProjectMemberRole(projectId);
  return (
    <Modal title={`Edit role — ${member.user.first_name} ${member.user.last_name}`} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); update({ userId: member.user.id, data: { role } }, { onSuccess: onClose }); }} className="flex flex-col gap-4">
        <RoleSelect value={role} onChange={setRole} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7]">Cancel</button>
          <button type="submit" disabled={isPending} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60">
            {isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function RemoveMemberModal({ projectId, member, onClose }: { projectId: string; member: ProjectMember; onClose: () => void }) {
  const { mutate: remove, isPending } = useRemoveProjectMember(projectId);
  return (
    <Modal title="Remove member" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-4">
        Remove <strong>{member.user.first_name} {member.user.last_name}</strong> from this project?
      </p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7]">Cancel</button>
        <button onClick={() => remove(member.user.id, { onSuccess: onClose })} disabled={isPending} className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60">
          {isPending ? 'Removing…' : 'Remove'}
        </button>
      </div>
    </Modal>
  );
}

export function TransferOwnershipModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const { data: members } = useProjectMembers(projectId);
  const { mutate: transfer, isPending } = useTransferProjectOwnership(projectId);
  const [newOwnerId, setNewOwnerId] = useState('');
  const [role, setRole] = useState<AssignableProjectRole>('project_admin');
  const candidates = (members?.items ?? []).filter((m) => m.role !== 'owner');

  return (
    <Modal title="Transfer ownership" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-4">Select a member to become the new owner. You will keep the role assigned below.</p>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">New owner</label>
          <select value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]">
            <option value="">Select a member…</option>
            {candidates.map((m) => (
              <option key={m.user.id} value={m.user.id}>{m.user.first_name} {m.user.last_name} ({m.user.email})</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Your role after transfer</label>
          <RoleSelect value={role} onChange={setRole} />
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <button onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors">Cancel</button>
        <button
          disabled={!newOwnerId || isPending}
          onClick={() => transfer({ new_owner_id: newOwnerId, role }, { onSuccess: onClose })}
          className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Transferring…' : 'Transfer ownership'}
        </button>
      </div>
    </Modal>
  );
}

export function DeleteProjectModal({ projectId, name, onClose }: { projectId: string; name: string; onClose: () => void }) {
  const router = useRouter();
  const { mutate: del, isPending } = useDeleteProject(projectId);
  return (
    <Modal title="Delete project" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-2">
        This will permanently delete <strong className="text-[#172B4D]">{name}</strong> and all its tickets, sprints, and files.
      </p>
      <p className="text-sm font-medium text-[#BF2600] mb-5">This action cannot be undone.</p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors">Cancel</button>
        <button
          onClick={() => del(undefined, { onSuccess: () => { onClose(); router.push('/app/projects'); } })}
          disabled={isPending}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Deleting…' : 'Yes, delete project'}
        </button>
      </div>
    </Modal>
  );
}
