'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/Modal';
import {
  useUpdateTeam, useDeleteTeam,
  useInviteMember, useUpdateMemberRole, useRemoveMember,
  useTransferOwnership,
} from '@/features/teams/hooks';
import { useTeamMembers } from '@/features/teams/hooks';
import type { TeamMember } from '@/features/teams/types';

export function EditTeamModal({ teamId, name, onClose }: { teamId: string; name: string; onClose: () => void }) {
  const [value, setValue] = useState(name);
  const { mutate: update, isPending } = useUpdateTeam(teamId);
  return (
    <Modal title="Edit team" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); update({ name: value.trim() }, { onSuccess: onClose }); }} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Team name</label>
          <input value={value} onChange={(e) => setValue(e.target.value)} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]" autoFocus />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7]">Cancel</button>
          <button type="submit" disabled={isPending || !value.trim()} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60">
            {isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function InviteMemberModal({ teamId, onClose }: { teamId: string; onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'member'>('member');
  const { mutate: invite, isPending } = useInviteMember(teamId);
  return (
    <Modal title="Invite member" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); invite({ email: email.trim(), role }, { onSuccess: onClose }); }} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]" autoFocus />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'member')} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]">
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7]">Cancel</button>
          <button type="submit" disabled={isPending || !email.trim()} className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60">
            {isPending ? 'Inviting…' : 'Invite'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function EditRoleModal({ teamId, member, onClose }: { teamId: string; member: TeamMember; onClose: () => void }) {
  const [role, setRole] = useState<'admin' | 'member'>(member.role === 'owner' ? 'admin' : member.role);
  const { mutate: update, isPending } = useUpdateMemberRole(teamId);
  return (
    <Modal title={`Edit role — ${member.user.first_name} ${member.user.last_name}`} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); update({ userId: member.user.id, data: { role } }, { onSuccess: onClose }); }} className="flex flex-col gap-4">
        <select value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'member')} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]">
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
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

export function RemoveMemberModal({ teamId, member, onClose }: { teamId: string; member: TeamMember; onClose: () => void }) {
  const { mutate: remove, isPending } = useRemoveMember(teamId);
  return (
    <Modal title="Remove member" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-4">
        Remove <strong>{member.user.first_name} {member.user.last_name}</strong> from this team?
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

export function TransferOwnershipModal({ teamId, onClose }: { teamId: string; onClose: () => void }) {
  const { data: members } = useTeamMembers(teamId);
  const { mutate: transfer, isPending } = useTransferOwnership(teamId);
  const [newOwnerId, setNewOwnerId] = useState('');
  const [role, setRole] = useState<'admin' | 'member'>('admin');
  const candidates = (members?.items ?? []).filter((m) => m.role !== 'owner');

  return (
    <Modal title="Transfer ownership" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-4">
        Select a member to become the new owner. You will keep the role you assign yourself below.
      </p>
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
          <select value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'member')} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]">
            <option value="admin">Admin</option>
            <option value="member">Member</option>
          </select>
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

export function DeleteTeamModal({ teamId, name, onClose }: { teamId: string; name: string; onClose: () => void }) {
  const router = useRouter();
  const { mutate: del, isPending } = useDeleteTeam(teamId);
  return (
    <Modal title="Delete team" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-2">
        This will permanently delete <strong className="text-[#172B4D]">{name}</strong> and all associated projects and data.
      </p>
      <p className="text-sm font-medium text-[#BF2600] mb-5">This action cannot be undone.</p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors">Cancel</button>
        <button
          onClick={() => del(undefined, { onSuccess: () => { onClose(); router.push('/app/teams'); } })}
          disabled={isPending}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Deleting…' : 'Yes, delete team'}
        </button>
      </div>
    </Modal>
  );
}
