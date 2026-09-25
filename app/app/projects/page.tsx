'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, FolderOpen } from 'lucide-react';
import { useProjects, useCreateProject } from '@/features/projects/hooks';
import { Pagination } from '@/components/ui/Pagination';
import { useTeams } from '@/features/teams/hooks';
import type { Project } from '@/features/projects/types';

function ProjectCard({ project, onClick }: { project: Project; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-[#DFE1E6] p-5 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="bg-[#DEEBFF] text-[#0052CC] rounded px-1.5 py-0.5 text-[11px] font-bold shrink-0">{project.key}</span>
        <span className="font-semibold text-[15px] text-[#172B4D] truncate">{project.name}</span>
      </div>
      <p className="text-[13px] text-[#6B778C] line-clamp-2 mb-3">{project.description || 'No description.'}</p>
      <div className="text-[12px] text-[#6B778C]">
        Team: <span className="font-medium text-[#172B4D]">{project.team.name}</span>
      </div>
    </div>
  );
}

function CreateProjectModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [teamId, setTeamId] = useState('');
  const { data: teamsData } = useTeams();
  const { mutate: create, isPending } = useCreateProject(teamId);

  const teams = teamsData?.items ?? [];

  const autoKey = (n: string) => n.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || '';

  const handleNameChange = (v: string) => {
    setName(v);
    if (!key) setKey(autoKey(v));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !key.trim() || !teamId) return;
    create({ name: name.trim(), key: key.trim(), description: description.trim() }, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 className="text-[17px] font-semibold text-[#172B4D] mb-4">Create project</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Team <span className="text-[#BF2600]">*</span></label>
            <select
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            >
              <option value="">Select a team…</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          <div className="flex gap-3">
            <div className="flex flex-col gap-1 flex-1">
              <label className="text-[13px] font-medium text-[#172B4D]">Project name <span className="text-[#BF2600]">*</span></label>
              <input
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Mobile App"
                className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1 w-24">
              <label className="text-[13px] font-medium text-[#172B4D]">Key <span className="text-[#BF2600]">*</span></label>
              <input
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                placeholder="MOB"
                className="rounded border border-[#DFE1E6] px-3 py-2 text-sm font-mono outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What is this project about?"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors">Cancel</button>
            <button
              type="submit"
              disabled={isPending || !name.trim() || !key.trim() || !teamId}
              className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Creating…' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const LIMIT = 20;

export default function ProjectsPage() {
  const router = useRouter();
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useProjects({ limit: LIMIT, offset });
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold text-[#172B4D] mb-1">Projects</h1>
          <p className="text-[#6B778C] text-sm">
            {isLoading ? 'Loading…' : `${data?.total ?? 0} project${data?.total !== 1 ? 's' : ''} across all teams.`}
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors"
        >
          <Plus size={14} /> New project
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-[#DFE1E6] p-5 h-28 animate-pulse" />
          ))}
        </div>
      ) : (data?.items ?? []).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FolderOpen size={40} className="text-[#DFE1E6] mb-4" />
          <p className="text-[#6B778C]">No projects yet.</p>
          <button onClick={() => setCreateOpen(true)} className="mt-4 text-sm text-[#5B6AF0] hover:underline">
            Create your first project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data?.items ?? []).map((p) => (
            <ProjectCard key={p.id} project={p} onClick={() => router.push(`/app/projects/${p.id}`)} />
          ))}
        </div>
      )}

      {data && data.total > LIMIT && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-[12px] text-[#6B778C]">
            {offset + 1}–{Math.min(offset + LIMIT, data.total)} of {data.total} projects
          </span>
          <Pagination
            page={Math.floor(offset / LIMIT) + 1}
            totalPages={Math.ceil(data.total / LIMIT)}
            goToPage={(p) => setOffset((p - 1) * LIMIT)}
          />
        </div>
      )}

      {createOpen && <CreateProjectModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}
