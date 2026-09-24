'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import {
  useTeam, useTeamMembers, useTeamProjects,
  useUpdateTeam, useDeleteTeam,
  useInviteMember, useUpdateMemberRole, useRemoveMember,
  useTransferOwnership,
} from '@/features/teams/hooks';
import type { TeamMember, ProjectInTeam } from '@/features/teams/types';

const TABS = ['Overview', 'Members', 'Projects', 'Settings'] as const;
type Tab = typeof TABS[number];

// ── Modals ────────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 className="text-[17px] font-semibold text-[#172B4D] mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function EditTeamModal({ teamId, name, onClose }: { teamId: string; name: string; onClose: () => void }) {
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

function InviteMemberModal({ teamId, onClose }: { teamId: string; onClose: () => void }) {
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

function EditRoleModal({ teamId, member, onClose }: { teamId: string; member: TeamMember; onClose: () => void }) {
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

function RemoveMemberModal({ teamId, member, onClose }: { teamId: string; member: TeamMember; onClose: () => void }) {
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

// ── Tabs ──────────────────────────────────────────────────────────────────────

function OverviewTab({ teamId, memberCount }: { teamId: string; memberCount: number }) {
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

function MembersTab({ teamId }: { teamId: string }) {
  const { data, isLoading } = useTeamMembers(teamId);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<TeamMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null);

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={() => setInviteOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors">
          <Plus size={14} /> Invite member
        </button>
      </div>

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
                      <div className="w-7 h-7 rounded-full bg-[#5B6AF0] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                        {(m.user.first_name[0] ?? '') + (m.user.last_name[0] ?? '')}
                      </div>
                      <span className="font-medium text-[13px] text-[#172B4D]">{m.user.first_name} {m.user.last_name}</span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 text-[13px] text-[#6B778C]">{m.user.email}</td>
                  <td className="px-3.5 py-3 text-[13px] text-[#6B778C] capitalize">{m.role}</td>
                  <td className="px-3.5 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditTarget(m)} className="px-2.5 py-1 rounded border border-[#DFE1E6] text-[12px] text-[#172B4D] hover:bg-[#F4F5F7] transition-colors">Edit role</button>
                      <button onClick={() => setRemoveTarget(m)} className="px-2.5 py-1 rounded border border-[#FFEBE6] text-[12px] text-[#BF2600] hover:bg-[#FFEBE6] transition-colors">Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {inviteOpen && <InviteMemberModal teamId={teamId} onClose={() => setInviteOpen(false)} />}
      {editTarget && <EditRoleModal teamId={teamId} member={editTarget} onClose={() => setEditTarget(null)} />}
      {removeTarget && <RemoveMemberModal teamId={teamId} member={removeTarget} onClose={() => setRemoveTarget(null)} />}
    </div>
  );
}

function ProjectsTab({ teamId }: { teamId: string }) {
  const { data, isLoading } = useTeamProjects(teamId);
  const router = useRouter();

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-[#5B6AF0]" /></div>;

  return (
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
  );
}

function TransferOwnershipModal({ teamId, onClose }: { teamId: string; onClose: () => void }) {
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
          <select
            value={newOwnerId}
            onChange={(e) => setNewOwnerId(e.target.value)}
            className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]"
          >
            <option value="">Select a member…</option>
            {candidates.map((m) => (
              <option key={m.user.id} value={m.user.id}>
                {m.user.first_name} {m.user.last_name} ({m.user.email})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Your role after transfer</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as 'admin' | 'member')}
            className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]"
          >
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

function DeleteTeamModal({ teamId, name, onClose }: { teamId: string; name: string; onClose: () => void }) {
  const router = useRouter();
  const { mutate: del, isPending: deleting } = useDeleteTeam(teamId);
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
          disabled={deleting}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
        >
          {deleting ? 'Deleting…' : 'Yes, delete team'}
        </button>
      </div>
    </Modal>
  );
}

function SettingsTab({ teamId, name }: { teamId: string; name: string }) {
  const [editOpen, setEditOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 max-w-lg">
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

      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Transfer ownership</h3>
        <p className="text-[13px] text-[#6B778C] mb-4">Assign ownership of this team to another member.</p>
        <button
          onClick={() => setTransferOpen(true)}
          className="px-4 py-2 rounded border border-[#DFE1E6] text-sm font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
        >
          Transfer ownership…
        </button>
      </div>

      <div className="bg-white rounded-lg border border-[#FFEBE6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Danger zone</h3>
        <p className="text-[13px] text-[#6B778C] mb-4">Permanently deletes the team and all associated data.</p>
        <button
          onClick={() => setDeleteOpen(true)}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] transition-colors"
        >
          Delete team…
        </button>
      </div>

      {editOpen && <EditTeamModal teamId={teamId} name={name} onClose={() => setEditOpen(false)} />}
      {transferOpen && <TransferOwnershipModal teamId={teamId} onClose={() => setTransferOpen(false)} />}
      {deleteOpen && <DeleteTeamModal teamId={teamId} name={name} onClose={() => setDeleteOpen(false)} />}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function TeamDetailPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const router = useRouter();
  const { data: team, isLoading } = useTeam(teamId);

  const [tab, setTab] = useState<Tab>('Overview');

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('tab') ?? '';
    const match = TABS.find((t) => t.toLowerCase() === raw.toLowerCase());
    if (match) setTab(match);
  }, []);

  const handleTabChange = (t: Tab) => {
    setTab(t);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', t.toLowerCase());
    router.replace(url.pathname + url.search);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#5B6AF0]" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex-1 flex items-center justify-center text-[#6B778C]">Team not found.</div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <button onClick={() => router.push('/app/teams')} className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors">
        <ArrowLeft size={14} /> All teams
      </button>

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#253858] flex items-center justify-center text-white text-[16px] font-bold">
            {team.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-[22px] font-semibold text-[#172B4D]">{team.name}</h1>
            <p className="text-[13px] text-[#6B778C]">{team.member_count} member{team.member_count !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#DFE1E6] mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-2.5 text-[14px] border-b-2 -mb-px transition-colors ${
              tab === t
                ? 'text-[#172B4D] border-[#5B6AF0] font-semibold'
                : 'text-[#6B778C] border-transparent hover:text-[#172B4D]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && <OverviewTab teamId={teamId} memberCount={team.member_count} />}
      {tab === 'Members'  && <MembersTab teamId={teamId} />}
      {tab === 'Projects' && <ProjectsTab teamId={teamId} />}
      {tab === 'Settings' && <SettingsTab teamId={teamId} name={team.name} />}
    </div>
  );
}
