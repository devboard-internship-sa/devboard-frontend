'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Users } from 'lucide-react';
import { useTeams, useCreateTeam } from '@/features/teams/hooks';
import { Pagination } from '@/components/ui/Pagination';
import type { TeamListItem } from '@/features/teams/types';

function TeamCard({ team, onClick }: { team: TeamListItem; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-[#DFE1E6] p-5 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-[#253858] flex items-center justify-center text-white text-[13px] font-bold shrink-0">
          {team.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[15px] text-[#172B4D] mb-1 truncate">{team.name}</div>
          <div className="text-[12px] text-[#6B778C]">
            Created by {team.created_by.first_name} {team.created_by.last_name}
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateTeamModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const { mutate: create, isPending } = useCreateTeam();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    create({ name: name.trim() }, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 className="text-[17px] font-semibold text-[#172B4D] mb-4">Create team</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Team name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Platform"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Creating…' : 'Create team'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const LIMIT = 20;

export default function TeamsPage() {
  const router = useRouter();
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useTeams({ limit: LIMIT, offset });
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold text-[#172B4D] mb-1">Teams</h1>
          <p className="text-[#6B778C] text-sm">
            {isLoading ? 'Loading…' : `${data?.total ?? 0} team${data?.total !== 1 ? 's' : ''} in your workspace.`}
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors"
        >
          <Plus size={14} /> New team
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-[#DFE1E6] p-5 h-20 animate-pulse" />
          ))}
        </div>
      ) : (data?.items ?? []).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Users size={40} className="text-[#DFE1E6] mb-4" />
          <p className="text-[#6B778C]">You are not a member of any team yet.</p>
          <button onClick={() => setCreateOpen(true)} className="mt-4 text-sm text-[#5B6AF0] hover:underline">
            Create your first team
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data?.items ?? []).map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              onClick={() => router.push(`/app/teams/${team.id}`)}
            />
          ))}
        </div>
      )}

      {data && data.total > LIMIT && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-[12px] text-[#6B778C]">
            {offset + 1}–{Math.min(offset + LIMIT, data.total)} of {data.total} teams
          </span>
          <Pagination
            page={Math.floor(offset / LIMIT) + 1}
            totalPages={Math.ceil(data.total / LIMIT)}
            goToPage={(p) => setOffset((p - 1) * LIMIT)}
          />
        </div>
      )}

      {createOpen && <CreateTeamModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}
