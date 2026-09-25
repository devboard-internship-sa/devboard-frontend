'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  LayoutGrid, Users, FolderOpen, ChevronRight, ChevronDown,
  Kanban, AlignLeft, Zap, Layers, Tag, BarChart2, Settings,
  LogOut, Paperclip, LayoutDashboard,
} from 'lucide-react';
import { useTeams } from '@/features/teams/hooks';
import { useProjects } from '@/features/projects/hooks';
import { useLogout } from '@/features/auth/hooks';
import { useProjectPermissions } from '@/features/permissions/hooks';

const PROJECT_VIEWS = [
  { key: 'home',     label: 'Home',     icon: LayoutDashboard },
  { key: 'board',    label: 'Board',    icon: Kanban },
  { key: 'backlog',  label: 'Backlog',  icon: AlignLeft },
  { key: 'tickets',  label: 'Issues',   icon: Zap },
  { key: 'sprints',  label: 'Sprints',  icon: Layers },
  { key: 'labels',   label: 'Labels',   icon: Tag },
  { key: 'files',    label: 'Files',    icon: Paperclip },
  { key: 'reports',  label: 'Reports',  icon: BarChart2 },
  { key: 'settings', label: 'Settings', icon: Settings },
] as const;

function ProjectSubNav({ projectId, path, currentTab }: { projectId: string; path: string; currentTab: string }) {
  const router = useRouter();
  const { canEditProject, isLoading } = useProjectPermissions(projectId);

  const visibleViews = PROJECT_VIEWS.filter(v => {
    if (v.key === 'settings') return isLoading || canEditProject;
    return true;
  });

  return (
    <>
      {visibleViews.map((v) => {
        const base = `/app/projects/${projectId}`;
        const onProjectRoot = path === base;
        let href: string;
        let isActive: boolean;
        if (v.key === 'home') {
          href = base;
          isActive = onProjectRoot && currentTab !== 'settings';
        } else if (v.key === 'settings') {
          href = `${base}?tab=settings`;
          isActive = onProjectRoot && currentTab === 'settings';
        } else {
          href = `${base}/${v.key}`;
          isActive = path.startsWith(`${base}/${v.key}`);
        }
        return (
          <button
            key={v.key}
            onClick={() => router.push(href)}
            className={`flex w-full items-center gap-1.5 rounded pl-6 pr-3 py-[3px] text-[12px] transition-colors ${
              isActive
                ? 'bg-[rgba(91,106,240,0.22)] text-white'
                : 'text-white/50 hover:bg-white/5 hover:text-white'
            }`}
          >
            <v.icon size={12} className="shrink-0" />
            {v.label}
          </button>
        );
      })}
    </>
  );
}

function TeamRow({ teamId, teamName, badge, currentProjectId, path }: {
  teamId: string;
  teamName: string;
  badge: string;
  currentProjectId: string | null;
  path: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') ?? '';
  const [open, setOpen] = useState(false);
  const { data: allProjects } = useProjects({ limit: 100 });
  const projects = (allProjects?.items ?? []).filter((p) => p.team.id === teamId);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-1.5 rounded px-3 py-1.5 text-[13px] text-white/65 hover:bg-white/5 hover:text-white transition-colors"
      >
        {open
          ? <ChevronDown size={10} className="opacity-50 shrink-0" />
          : <ChevronRight size={10} className="opacity-50 shrink-0" />}
        <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white/10 text-[9px] font-bold text-white">
          {badge}
        </span>
        <span className="font-medium truncate">{teamName}</span>
      </button>

      {open && (
        <div className="pl-4">
          {projects.map((project) => (
            <div key={project.id}>
              <button
                onClick={() => router.push(`/app/projects/${project.id}`)}
                className={`flex w-full items-center gap-1.5 rounded px-3 py-1 text-[12px] transition-colors ${
                  currentProjectId === project.id
                    ? 'bg-[rgba(91,106,240,0.2)] text-white'
                    : 'text-white/55 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-white/10 text-[8px] font-bold text-white/70">
                  {project.key.slice(0, 2)}
                </span>
                <span className="truncate">{project.name}</span>
              </button>

              {currentProjectId === project.id && (
                <ProjectSubNav
                  projectId={project.id}
                  path={path}
                  currentTab={currentTab}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const router = useRouter();
  const path = usePathname();
  const { data: teamsData } = useTeams();
  const { mutate: logout, isPending: loggingOut } = useLogout();

  const currentProjectId = path.match(/\/app\/projects\/([^/]+)/)?.[1] ?? null;

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => router.push('/login'),
    });
  };

  const navLink = (href: string, icon: React.FC<{ size?: number; className?: string }>, label: string) => {
    const active = path === href || path.startsWith(href + '/');
    const Icon = icon;
    return (
      <Link
        href={href}
        className={`flex items-center gap-2 rounded px-3 py-1.5 text-[13px] transition-colors ${
          active ? 'bg-[rgba(91,106,240,0.28)] text-white' : 'text-white/65 hover:bg-white/7 hover:text-white'
        }`}
      >
        <Icon size={15} className="shrink-0" />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <aside className="w-[220px] min-w-[220px] bg-[#253858] flex flex-col overflow-hidden">
      {/* Logo */}
      <div className="px-3 pt-4 pb-3 border-b border-white/7 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#5B6AF0] flex items-center justify-center shrink-0">
            <LayoutGrid size={15} color="#fff" />
          </div>
          <span className="text-white font-bold text-[15px] tracking-tight">Devboard</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        <p className="px-3 pt-1 pb-0.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">
          Workspace
        </p>
        {navLink('/app/teams', Users, 'Teams')}
        {navLink('/app/projects', FolderOpen, 'Projects')}

        {(teamsData?.items ?? []).length > 0 && (
          <>
            <p className="px-3 pt-3 pb-0.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">
              Teams
            </p>
            {(teamsData?.items ?? []).map((team) => (
              <TeamRow
                key={team.id}
                teamId={team.id}
                teamName={team.name}
                badge={team.name.slice(0, 2).toUpperCase()}
                currentProjectId={currentProjectId}
                path={path}
              />
            ))}
          </>
        )}
      </nav>

      {/* Logout */}
      <div className="px-2 py-2 border-t border-white/7 shrink-0">
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-1.5 rounded px-3 py-1.5 text-[12px] text-white/50 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
        >
          <LogOut size={14} />
          {loggingOut ? 'Signing out…' : 'Log out'}
        </button>
      </div>
    </aside>
  );
}
