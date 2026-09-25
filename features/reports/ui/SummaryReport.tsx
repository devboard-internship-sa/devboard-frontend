'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { CheckCircle2, Circle, Loader } from 'lucide-react';
import { useProjectSummary } from '../hooks';
import { ReportCard } from './ReportCard';

interface KpiProps { label: string; value: number; icon: React.ReactNode; color: string; bg: string }
function KpiCard({ label, value, icon, color, bg }: KpiProps) {
  return (
    <div className={`flex items-center gap-4 rounded-lg border border-[#DFE1E6] bg-white px-5 py-4`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${bg}`}>
        {icon}
      </span>
      <div>
        <p className="text-[26px] font-bold leading-none text-[#172B4D]">{value}</p>
        <p className={`mt-1 text-[11px] font-semibold uppercase tracking-wide ${color}`}>{label}</p>
      </div>
    </div>
  );
}

const PIE_COLORS = ['#DFE1E6', '#5B6AF0', '#00875A'];

export function SummaryReport({ projectId }: { projectId: string }) {
  const { data, isLoading } = useProjectSummary(projectId);

  const latest = data?.[data.length - 1];
  const todo        = latest?.todo_count        ?? 0;
  const inProgress  = latest?.in_progress_count ?? 0;
  const done        = latest?.done_count        ?? 0;
  const total       = todo + inProgress + done;

  const pieData = [
    { name: 'To Do',       value: todo },
    { name: 'In Progress', value: inProgress },
    { name: 'Done',        value: done },
  ].filter(d => d.value > 0);

  const trendData = (data ?? []).map(d => ({
    date: d.snapshot_date.slice(5),
    'To Do':       d.todo_count,
    'In Progress': d.in_progress_count,
    'Done':        d.done_count,
  }));

  return (
    <div className="flex flex-col gap-4">
      {/* KPI strip */}
      <div className="grid grid-cols-3 gap-3">
        <KpiCard label="To Do"       value={todo}       color="text-[#6B778C]" bg="bg-[#F4F5F7]" icon={<Circle      size={18} className="text-[#6B778C]" />} />
        <KpiCard label="In Progress" value={inProgress} color="text-[#0052CC]" bg="bg-[#DEEBFF]" icon={<Loader      size={18} className="text-[#0052CC]" />} />
        <KpiCard label="Done"        value={done}       color="text-[#006644]" bg="bg-[#E3FCEF]" icon={<CheckCircle2 size={18} className="text-[#00875A]" />} />
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 220px' }}>
        {/* Trend chart */}
        <ReportCard
          title="Status over time"
          subtitle="Daily ticket counts for the last 7 days"
          isLoading={isLoading}
          isEmpty={!data || data.length === 0}
        >
          <div className="px-4 pt-3 pb-5">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  {[['gTodo','#DFE1E6'],['gIP','#5B6AF0'],['gDone','#00875A']].map(([id, color]) => (
                    <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="10%"  stopColor={color} stopOpacity={0.5} />
                      <stop offset="90%" stopColor={color}  stopOpacity={0.03} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F4F5F7" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6B778C' }} axisLine={false} tickLine={false} allowDecimals={false} width={24} />
                <Tooltip contentStyle={{ border: '1px solid #DFE1E6', borderRadius: 6, fontSize: 12 }} />
                <Area type="monotone" dataKey="To Do"       stroke="#6B778C" fill="url(#gTodo)" strokeWidth={1.5} dot={false} />
                <Area type="monotone" dataKey="In Progress" stroke="#5B6AF0" fill="url(#gIP)"   strokeWidth={1.5} dot={false} />
                <Area type="monotone" dataKey="Done"        stroke="#00875A" fill="url(#gDone)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ReportCard>

        {/* Pie breakdown */}
        <ReportCard
          title="Current split"
          isLoading={isLoading}
          isEmpty={total === 0}
          emptyMessage="No tickets yet."
        >
          <div className="flex flex-col items-center px-4 pb-4 pt-3">
            <PieChart width={140} height={140}>
              <Pie data={pieData} cx={65} cy={65} innerRadius={42} outerRadius={62} paddingAngle={2} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ border: '1px solid #DFE1E6', borderRadius: 6, fontSize: 12 }} />
            </PieChart>
            <div className="mt-2 flex flex-col gap-1.5 w-full">
              {[
                { label: 'To Do',       value: todo,       color: '#6B778C', dot: '#DFE1E6' },
                { label: 'In Progress', value: inProgress, color: '#0052CC', dot: '#5B6AF0' },
                { label: 'Done',        value: done,       color: '#006644', dot: '#00875A' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ background: s.dot }} />
                    <span className="text-[#6B778C]">{s.label}</span>
                  </div>
                  <span className="font-semibold" style={{ color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ReportCard>
      </div>

      {/* Points table */}
      <ReportCard
        title="Daily snapshot"
        isLoading={isLoading}
        isEmpty={!data || data.length === 0}
      >
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
              {['Date', 'To Do', 'In Progress', 'Done', 'Pts completed'].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold text-[#6B778C] uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data ?? []).slice().reverse().map(d => (
              <tr key={d.snapshot_date} className="border-b border-[#F4F5F7] hover:bg-[#FAFBFC]">
                <td className="px-4 py-2.5 font-medium text-[#172B4D]">{d.snapshot_date}</td>
                <td className="px-4 py-2.5 text-[#6B778C]">{d.todo_count}</td>
                <td className="px-4 py-2.5 text-[#0052CC]">{d.in_progress_count}</td>
                <td className="px-4 py-2.5 text-[#006644]">{d.done_count}</td>
                <td className="px-4 py-2.5 font-semibold text-[#172B4D]">{d.points_completed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ReportCard>
    </div>
  );
}
