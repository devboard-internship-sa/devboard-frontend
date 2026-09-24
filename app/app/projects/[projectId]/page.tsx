'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import {
  useProject, useUpdateProject, useDeleteProject,
  useProjectMembers, useAddProjectMember, useUpdateProjectMemberRole,
  useRemoveProjectMember, useTransferProjectOwnership,
} from '@/features/projects/hooks';
import type { ProjectMember, AssignableProjectRole } from '@/features/projects/types';

const TABS = ['Overview', 'Members', 'Settings'] as const;
type Tab = typeof TABS[number];

// ── Modal shell ───────────────────────────────────────────────────────────────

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

// ── Modals ────────────────────────────────────────────────────────────────────

function EditProjectModal({
  projectId, name, description, onClose,
}: { projectId: string; name: string; description: string; onClose: () => void }) {
  const [nameVal, setNameVal] = useState(name);
  const [descVal, setDescVal] = useState(description);
  const { mutate: update, isPending } = useUpdateProject(projectId);

  return (
    <Modal title="Edit project" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({ name: nameVal.trim(), description: descVal.trim() }, { onSuccess: onClose });
        }}
        className="flex flex-col gap-4"
      >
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

function RoleSelect({ value, onChange }: { value: AssignableProjectRole; onChange: (r: AssignableProjectRole) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as AssignableProjectRole)} className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0]">
      <option value="viewer">Viewer</option>
      <option value="contributor">Contributor</option>
      <option value="project_admin">Project Admin</option>
    </select>
  );
}

function AddMemberModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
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

function EditRoleModal({ projectId, member, onClose }: { projectId: string; member: ProjectMember; onClose: () => void }) {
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

function RemoveMemberModal({ projectId, member, onClose }: { projectId: string; member: ProjectMember; onClose: () => void }) {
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

function TransferOwnershipModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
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

function DeleteProjectModal({ projectId, name, onClose }: { projectId: string; name: string; onClose: () => void }) {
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

// ── Tabs ──────────────────────────────────────────────────────────────────────

function OverviewTab({ projectId }: { projectId: string }) {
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
              <div className="w-6 h-6 rounded-full bg-[#5B6AF0] flex items-center justify-center text-[9px] font-bold text-white shrink-0">
                {(m.user.first_name[0] ?? '') + (m.user.last_name[0] ?? '')}
              </div>
              <span className="text-[13px] font-medium text-[#172B4D] flex-1 truncate">{m.user.first_name} {m.user.last_name}</span>
              <span className="text-[11px] text-[#6B778C] capitalize">{m.role}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MembersTab({ projectId }: { projectId: string }) {
  const { data, isLoading } = useProjectMembers(projectId);
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ProjectMember | null>(null);
  const [removeTarget, setRemoveTarget] = useState<ProjectMember | null>(null);

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors">
          <Plus size={14} /> Add member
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

      {addOpen && <AddMemberModal projectId={projectId} onClose={() => setAddOpen(false)} />}
      {editTarget && <EditRoleModal projectId={projectId} member={editTarget} onClose={() => setEditTarget(null)} />}
      {removeTarget && <RemoveMemberModal projectId={projectId} member={removeTarget} onClose={() => setRemoveTarget(null)} />}
    </div>
  );
}

function SettingsTab({ projectId, name, projectKey, description }: { projectId: string; name: string; projectKey: string; description: string }) {
  const [editOpen, setEditOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 max-w-lg">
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

      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Transfer ownership</h3>
        <p className="text-[13px] text-[#6B778C] mb-4">Assign ownership of this project to another member.</p>
        <button onClick={() => setTransferOpen(true)} className="px-4 py-2 rounded border border-[#DFE1E6] text-sm font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors">
          Transfer ownership…
        </button>
      </div>

      <div className="bg-white rounded-lg border border-[#FFEBE6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Danger zone</h3>
        <p className="text-[13px] text-[#6B778C] mb-4">Permanently deletes the project, all its tickets, sprints, and files.</p>
        <button onClick={() => setDeleteOpen(true)} className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] transition-colors">
          Delete project…
        </button>
      </div>

      {editOpen && <EditProjectModal projectId={projectId} name={name} description={description} onClose={() => setEditOpen(false)} />}
      {transferOpen && <TransferOwnershipModal projectId={projectId} onClose={() => setTransferOpen(false)} />}
      {deleteOpen && <DeleteProjectModal projectId={projectId} name={name} onClose={() => setDeleteOpen(false)} />}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const { data: project, isLoading } = useProject(projectId);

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

  if (!project) {
    return <div className="flex-1 flex items-center justify-center text-[#6B778C]">Project not found.</div>;
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <button onClick={() => router.push('/app/projects')} className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors">
        <ArrowLeft size={14} /> All projects
      </button>

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#0052CC] flex items-center justify-center text-white text-[11px] font-bold tracking-wider shrink-0">
            {project.key}
          </div>
          <div>
            <h1 className="text-[22px] font-semibold text-[#172B4D]">{project.name}</h1>
            <p className="text-[13px] text-[#6B778C]">
              Team: <span className="font-medium">{project.team.name}</span>
            </p>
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

      {tab === 'Overview' && <OverviewTab projectId={projectId} />}
      {tab === 'Members'  && <MembersTab projectId={projectId} />}
      {tab === 'Settings' && <SettingsTab projectId={projectId} name={project.name} projectKey={project.key} description={project.description} />}
    </div>
  );
}
