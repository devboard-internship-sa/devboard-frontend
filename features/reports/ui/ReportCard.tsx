import { Loader2 } from 'lucide-react';

interface Props {
  title: string;
  subtitle?: string;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function ReportCard({
  title,
  subtitle,
  isLoading,
  isEmpty,
  emptyMessage = 'No data available.',
  headerRight,
  children,
}: Props) {
  return (
    <div className="bg-white rounded-lg border border-[#DFE1E6] overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#DFE1E6]">
        <div>
          <p className="text-[14px] font-semibold text-[#172B4D]">{title}</p>
          {subtitle && <p className="text-[12px] text-[#6B778C] mt-0.5">{subtitle}</p>}
        </div>
        {headerRight}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={20} className="animate-spin text-[#5B6AF0]" />
        </div>
      ) : isEmpty ? (
        <p className="py-12 text-center text-[13px] text-[#6B778C]">{emptyMessage}</p>
      ) : (
        children
      )}
    </div>
  );
}
