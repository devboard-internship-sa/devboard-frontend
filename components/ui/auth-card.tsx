import { LayoutGrid } from 'lucide-react';
import type { ReactNode } from 'react';

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] px-4 py-8">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5B6AF0]">
            <LayoutGrid size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#172B4D]">
            Devboard
          </span>
        </div>
        <div className="rounded-md border border-[#DFE1E6] bg-white p-8 shadow-sm">
          <h2 className="mb-1 text-xl font-semibold text-[#172B4D]">{title}</h2>
          {subtitle ? (
            <p className="mb-6 text-[13px] text-[#6B778C]">{subtitle}</p>
          ) : (
            <div className="mb-6" />
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
