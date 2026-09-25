'use client';

import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useSprints } from '@/features/sprints/hooks';
import { useBurndownReport } from '../hooks';
import { ReportCard } from './ReportCard';

export function BurndownReport({ projectId }: { projectId: string }) {
  const { data: sprintsData } = useSprints(projectId);
  const sprints = sprintsData?.items ?? [];

  const activeSprint = sprints.find(s => s.status === 'active') ?? sprints[0];
  const [selectedSprintId, setSelectedSprintId] = useState<string>('');

  const sprintId = selectedSprintId || activeSprint?.id || '';

  const { data, isLoading } = useBurndownReport(projectId, sprintId);

  const chartData = (data?.data ?? []).map(p => ({
    date: p.date.slice(5),
    Remaining: p.remaining_points,
    Ideal: Math.round(p.ideal_points),
  }));

  const sprintSelector = (
    <select
      value={sprintId}
      onChange={e => setSelectedSprintId(e.target.value)}
      className="rounded border border-[#DFE1E6] bg-white px-2.5 py-1.5 text-[12px] text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#5B6AF0]"
    >
      {sprints.map(s => (
        <option key={s.id} value={s.id}>{s.name}</option>
      ))}
    </select>
  );

  return (
    <div className="flex flex-col gap-4">
      <ReportCard
        title={data ? `Burndown — ${data.sprint_name}` : 'Burndown'}
        subtitle={data ? `${data.total_points} total points · ${data.start_date} → ${data.end_date} · ${data.status}` : 'Remaining story points over time'}
        isLoading={isLoading || (!sprintId && sprints.length === 0)}
        isEmpty={sprints.length === 0}
        emptyMessage="No sprints found for this project."
        headerRight={sprints.length > 0 ? sprintSelector : undefined}
      >
        <div className="px-4 pt-4 pb-5">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F5F7" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ border: '1px solid #DFE1E6', borderRadius: 6, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Line type="monotone" dataKey="Remaining" stroke="#5B6AF0" strokeWidth={2} dot={false} connectNulls />
              <Line type="monotone" dataKey="Ideal"     stroke="#DFE1E6" strokeWidth={2} dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ReportCard>

      {data && (
        <ReportCard title="Data" isEmpty={chartData.length === 0}>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
                {['Date', 'Remaining pts', 'Ideal pts'].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold text-[#6B778C] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.data.map(p => (
                <tr key={p.date} className="border-b border-[#F4F5F7] hover:bg-[#FAFBFC] transition-colors">
                  <td className="px-4 py-2.5 font-medium text-[#172B4D]">{p.date}</td>
                  <td className="px-4 py-2.5 text-[#5B6AF0] font-medium">{p.remaining_points ?? '—'}</td>
                  <td className="px-4 py-2.5 text-[#6B778C]">{p.ideal_points.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ReportCard>
      )}
    </div>
  );
}
