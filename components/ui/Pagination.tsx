import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  goToPage: (n: number) => void;
  className?: string;
}

function getPageNumbers(page: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages: (number | '…')[] = [1];

  if (page > 3) pages.push('…');

  const start = Math.max(2, page - 1);
  const end   = Math.min(totalPages - 1, page + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (page < totalPages - 2) pages.push('…');
  pages.push(totalPages);

  return pages;
}

export function Pagination({ page, totalPages, goToPage, className = '' }: Props) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(page, totalPages);

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      <button
        onClick={() => goToPage(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className="flex items-center gap-0.5 rounded px-2 py-1 text-[12px] text-[#6B778C] hover:bg-[#F4F5F7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={13} /> Prev
      </button>

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`ell-${i}`} className="px-1 py-1 text-[12px] text-[#6B778C] select-none">…</span>
        ) : (
          <button
            key={p}
            onClick={() => goToPage(p as number)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`min-w-[28px] rounded px-2 py-1 text-[12px] transition-colors ${
              p === page
                ? 'bg-[#5B6AF0] text-white font-semibold pointer-events-none'
                : 'text-[#6B778C] hover:bg-[#F4F5F7]'
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => goToPage(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
        className="flex items-center gap-0.5 rounded px-2 py-1 text-[12px] text-[#6B778C] hover:bg-[#F4F5F7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Next <ChevronRight size={13} />
      </button>
    </div>
  );
}
