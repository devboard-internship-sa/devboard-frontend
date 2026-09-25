'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useTeam } from '@/features/teams/hooks';
import { OverviewTab, MembersTab, ProjectsTab, SettingsTab } from '@/features/teams/ui/TeamTabs';
import { AttachmentsPanel } from '@/features/attachments/ui/AttachmentsPanel';
import { useTeamPermissions } from '@/features/permissions/hooks';

const TABS = ['Overview', 'Members', 'Projects', 'Files', 'Settings'] as const;
type Tab = typeof TABS[number];

export default function TeamDetailPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: team, isLoading } = useTeam(teamId);
  const { canEditTeam, isLoading: permsLoading } = useTeamPermissions(teamId);

  const visibleTabs = TABS.filter(t => {
    if (t === 'Settings') return permsLoading || canEditTeam;
    return true;
  });

  const rawTab = searchParams.get('tab') ?? '';
  const tab: Tab = visibleTabs.find((t) => t.toLowerCase() === rawTab.toLowerCase()) ?? 'Overview';

  const handleTabChange = (t: Tab) => {
    router.replace(`/app/teams/${teamId}?tab=${t.toLowerCase()}`);
  };

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 size={32} className="animate-spin text-[#5B6AF0]" /></div>;
  }

  if (!team) {
    return <div className="flex-1 flex items-center justify-center text-[#6B778C]">Team not found.</div>;
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <button onClick={() => router.push('/app/teams')} className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors">
        <ArrowLeft size={14} /> All teams
      </button>

      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-12 h-12 rounded-xl bg-[#253858] flex items-center justify-center text-white text-[16px] font-bold shrink-0">
          {team.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h1 className="text-[22px] font-semibold text-[#172B4D]">{team.name}</h1>
          <p className="text-[13px] text-[#6B778C]">{team.member_count} member{team.member_count !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="flex border-b border-[#DFE1E6] mb-6">
        {visibleTabs.map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-2.5 text-[14px] border-b-2 -mb-px transition-colors ${
              tab === t ? 'text-[#172B4D] border-[#5B6AF0] font-semibold' : 'text-[#6B778C] border-transparent hover:text-[#172B4D]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && <OverviewTab teamId={teamId} memberCount={team.member_count} />}
      {tab === 'Members'  && <MembersTab teamId={teamId} />}
      {tab === 'Projects' && <ProjectsTab teamId={teamId} />}
      {tab === 'Files'    && (
        <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
          <AttachmentsPanel entityType="team" entityId={teamId} title="Team files" readOnly={!canEditTeam} />
        </div>
      )}
      {tab === 'Settings' && <SettingsTab teamId={teamId} name={team.name} />}
    </div>
  );
}
