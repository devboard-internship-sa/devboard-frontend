'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useProject } from '@/features/projects/hooks';
import { OverviewTab, MembersTab, SettingsTab } from '@/features/projects/ui/ProjectTabs';
import { IntegrationsTab } from '@/features/integrations/ui/IntegrationsTab';
import { ProjectActivityFeed } from '@/features/activity/ui/ProjectActivityFeed';
import { useProjectPermissions } from '@/features/permissions/hooks';

const TABS = ['Overview', 'Members', 'Settings', 'Integrations', 'Activity'] as const;
type Tab = typeof TABS[number];

export default function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: project, isLoading } = useProject(projectId);
  const { canEditProject, isLoading: permsLoading } = useProjectPermissions(projectId);

  const visibleTabs = TABS.filter(t => {
    if (t === 'Settings' || t === 'Integrations') return permsLoading || canEditProject;
    return true;
  });

  const rawTab = searchParams.get('tab') ?? '';
  const tab: Tab = visibleTabs.find((t) => t.toLowerCase() === rawTab.toLowerCase()) ?? 'Overview';

  const handleTabChange = (t: Tab) => {
    router.replace(`/app/projects/${projectId}?tab=${t.toLowerCase()}`);
  };

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 size={32} className="animate-spin text-[#5B6AF0]" /></div>;
  }

  if (!project) {
    return <div className="flex-1 flex items-center justify-center text-[#6B778C]">Project not found.</div>;
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <button onClick={() => router.push('/app/projects')} className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors">
        <ArrowLeft size={14} /> All projects
      </button>

      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-12 h-12 rounded-xl bg-[#0052CC] flex items-center justify-center text-white text-[11px] font-bold tracking-wider shrink-0">
          {project.key}
        </div>
        <div>
          <h1 className="text-[22px] font-semibold text-[#172B4D]">{project.name}</h1>
          <p className="text-[13px] text-[#6B778C]">Team: <span className="font-medium">{project.team.name}</span></p>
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

      {tab === 'Overview'      && <OverviewTab projectId={projectId} />}
      {tab === 'Members'       && <MembersTab projectId={projectId} />}
      {tab === 'Settings'      && <SettingsTab projectId={projectId} name={project.name} projectKey={project.key} description={project.description} />}
      {tab === 'Integrations'  && <IntegrationsTab projectId={projectId} />}
      {tab === 'Activity'      && <ProjectActivityFeed projectId={projectId} />}
    </div>
  );
}
