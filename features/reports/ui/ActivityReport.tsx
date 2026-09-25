'use client';

import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useActivityReport } from '../hooks';
import { useProjectMembers } from '@/features/projects/hooks';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';
import { ReportCard } from './ReportCard';

function isoToday() { return new Date().toISOString().slice(0, 10); }
function iso30DaysAgo() {
  const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().slice(0, 10);
}


export function ActivityReport({ projectId }: { projectId: string }) {
  const [since, setSince] = useState(iso30DaysAgo);
  const [until, setUntil] = useState(isoToday);

  const { data, isLoading } = useActivityReport(projectId, { since, until });
  const { data: membersData }  = useProjectMembers(projectId);

  // Build userId → member info lookup
  const memberMap = useMemo(() => {
    const map = new Map<string, {
      name: string;
      first_name: string;
      last_name: string;
      email: string;
      profile_picture: string | null;
    }>();
    for (const m of membersData?.items ?? []) {
      map.set(m.user.id, {
        name:            `${m.user.first_name} ${m.user.last_name}`.trim() || m.user.username,
        first_name:      m.user.first_name,
        last_name:       m.user.last_name,
        email:           m.user.email,
        profile_picture: m.user.profile_picture ?? null,
      });
    }
    return map;
  }, [membersData]);

  const users = data?.users ?? [];

  // Sort by total activity desc
  const sortedUsers = [...users].sort(
    (a, b) =>
      (b.tickets_created + b.tickets_completed + b.comments_added) -
      (a.tickets_created + a.tickets_completed + a.comments_added),
  );

  const topUser = sortedUsers[0];
  const topUserChart = topUser?.daily_breakdown?.map(d => ({
    date:       d.date.slice(5),
    Created:    d.tickets_created,
    Completed:  d.tickets_completed,
    Comments:   d.comments_added,
  })) ?? [];

  const dateFilter = (
    <div className="flex items-center gap-2 shrink-0">
      <input
        type="date" value={since} max={until}
        onChange={e => setSince(e.target.value)}
        className="rounded border border-[#DFE1E6] px-2 py-1 text-[12px] text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#5B6AF0]"
      />
      <span className="text-[11px] text-[#6B778C]">→</span>
      <input
        type="date" value={until} min={since}
        onChange={e => setUntil(e.target.value)}
        className="rounded border border-[#DFE1E6] px-2 py-1 text-[12px] text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#5B6AF0]"
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Team leaderboard */}
      <ReportCard
        title="Team activity"
        subtitle={data ? `${data.since} → ${data.until}` : undefined}
        isLoading={isLoading}
        isEmpty={users.length === 0}
        emptyMessage="No activity data for this period."
        headerRight={dateFilter}
      >
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
              {['Member', 'Tickets created', 'Tickets completed', 'Comments', 'Total'].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold text-[#6B778C] uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((u, rank) => {
              const member = memberMap.get(u.user_id);
              const name   = member?.name ?? u.user_id.slice(0, 8) + '…';
              const total  = u.tickets_created + u.tickets_completed + u.comments_added;

              return (
                <tr key={u.user_id} className="border-b border-[#F4F5F7] hover:bg-[#FAFBFC]">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {rank === 0 && total > 0 && (
                        <span className="text-[11px]">🏆</span>
                      )}
                      <UserAvatar
                        size="sm"
                        user={{
                          first_name:      member?.first_name      ?? u.user_id.slice(0, 1),
                          last_name:       member?.last_name        ?? '',
                          email:           member?.email            ?? '',
                          profile_picture: member?.profile_picture  ?? null,
                        }}
                      />
                      <span className="font-medium text-[#172B4D]">{name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-[#172B4D]">{u.tickets_created}</td>
                  <td className="px-4 py-2.5 text-[#006644] font-medium">{u.tickets_completed}</td>
                  <td className="px-4 py-2.5 text-[#0052CC]">{u.comments_added}</td>
                  <td className="px-4 py-2.5 font-semibold text-[#172B4D]">{total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ReportCard>

      {/* Daily trend for top contributor */}
      {topUserChart.length > 0 && topUser && (
        <ReportCard
          title={`Daily breakdown — ${memberMap.get(topUser.user_id)?.name ?? 'Top contributor'}`}
          subtitle="Tickets created, completed and comments per day"
        >
          <div className="px-4 pt-4 pb-5">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topUserChart} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F4F5F7" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ border: '1px solid #DFE1E6', borderRadius: 6, fontSize: 12 }} cursor={{ fill: '#F4F5F7' }} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Bar dataKey="Created"   fill="#5B6AF0" radius={[2, 2, 0, 0]} maxBarSize={20} />
                <Bar dataKey="Completed" fill="#00875A" radius={[2, 2, 0, 0]} maxBarSize={20} />
                <Bar dataKey="Comments"  fill="#0052CC" radius={[2, 2, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ReportCard>
      )}
    </div>
  );
}
