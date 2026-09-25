'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useVelocityReport } from '../hooks';
import { ReportCard } from './ReportCard';

function Trend({ value, avg }: { value: number; avg: number }) {
  if (value > avg) return <TrendingUp  size={13} className="text-[#006644]" />;
  if (value < avg) return <TrendingDown size={13} className="text-[#BF2600]" />;
  return <Minus size={13} className="text-[#6B778C]" />;
}

export function VelocityReport({ projectId }: { projectId: string }) {
  const { data, isLoading } = useVelocityReport(projectId, { limit: 10 });
  const items = data?.items ?? [];

  const avg = items.length
    ? Math.round(items.reduce((s, v) => s + v.completed_points, 0) / items.length)
    : 0;
  const best = items.length ? Math.max(...items.map(v => v.completed_points)) : 0;
  const last = items[items.length - 1]?.completed_points ?? 0;

  const chartData = items.map(v => ({
    sprint: v.sprint_name.length > 12 ? v.sprint_name.slice(0, 11) + '…' : v.sprint_name,
    pts: v.completed_points,
  }));

  return (
    <div className="flex flex-col gap-4">
      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Avg pts / sprint', value: avg },
          { label: 'Best sprint',      value: best },
          { label: 'Last sprint',      value: last },
        ].map(k => (
          <div key={k.label} className="flex flex-col items-center justify-center rounded-lg border border-[#DFE1E6] bg-white py-5 gap-1">
            <span className="text-[28px] font-bold text-[#172B4D] leading-none">{k.value}</span>
            <span className="text-[11px] text-[#6B778C] font-medium uppercase tracking-wide">{k.label}</span>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <ReportCard
        title="Completed points per sprint"
        subtitle="Story points delivered in each completed sprint"
        isLoading={isLoading}
        isEmpty={items.length === 0}
        emptyMessage="No completed sprints yet."
      >
        <div className="px-4 pt-4 pb-5">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F5F7" vertical={false} />
              <XAxis dataKey="sprint" tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ border: '1px solid #DFE1E6', borderRadius: 6, fontSize: 12 }}
                cursor={{ fill: '#F4F5F7' }}
                formatter={(v: number) => [`${v} pts`, 'Completed']}
              />
              {avg > 0 && (
                <ReferenceLine
                  y={avg}
                  stroke="#5B6AF0"
                  strokeDasharray="5 3"
                  label={{ value: `avg ${avg}`, position: 'right', fontSize: 10, fill: '#5B6AF0' }}
                />
              )}
              <Bar dataKey="pts" radius={[4, 4, 0, 0]} maxBarSize={52}>
                {chartData.map((d, i) => (
                  <Cell
                    key={i}
                    fill={d.pts >= avg ? '#5B6AF0' : '#A5ADBA'}
                    fillOpacity={d.pts === best ? 1 : 0.75}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-1 text-center text-[10px] text-[#6B778C]">
            Indigo = at or above average · Grey = below average
          </p>
        </div>
      </ReportCard>

      {/* Data table */}
      <ReportCard title="Sprint breakdown" isLoading={isLoading} isEmpty={items.length === 0}>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
              {['#', 'Sprint', 'Completed pts', 'vs Avg'].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold text-[#6B778C] uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((v, i) => {
              const diff = v.completed_points - avg;
              return (
                <tr key={v.sprint_id} className="border-b border-[#F4F5F7] hover:bg-[#FAFBFC]">
                  <td className="px-4 py-2.5 text-[#6B778C]">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium text-[#172B4D]">{v.sprint_name}</td>
                  <td className="px-4 py-2.5 font-semibold text-[#5B6AF0]">{v.completed_points}</td>
                  <td className="px-4 py-2.5">
                    {diff === 0 ? (
                      <span className="text-[12px] text-[#6B778C]">—</span>
                    ) : (
                      <span className={`flex items-center gap-1 text-[12px] font-medium ${diff > 0 ? 'text-[#006644]' : 'text-[#BF2600]'}`}>
                        <Trend value={v.completed_points} avg={avg} />
                        {diff > 0 ? `+${diff}` : diff}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ReportCard>
    </div>
  );
}
