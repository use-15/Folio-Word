import { X } from 'lucide-react';

interface PageThumbnailsPaneProps {
  open: boolean;
  pageCount: number;
  currentPage: number;
  plainText: string;
  onSelectPage: (pageNumber: number) => void;
  onClose: () => void;
}

export function PageThumbnailsPane({
  open,
  pageCount,
  currentPage,
  plainText,
  onSelectPage,
  onClose,
}: PageThumbnailsPaneProps) {
  if (!open) return null;

  const lines = plainText.split('\n').filter((l) => l.trim().length > 0);
  const linesPerPage = Math.max(4, Math.ceil(lines.length / Math.max(1, pageCount)));

  return (
    <aside
      aria-label="Page thumbnails"
      className="no-print hidden md:flex flex-col w-[144px] shrink-0 bg-[#f8f9fb] dark:bg-[#12161f] border-r border-[#e2e5eb] dark:border-[#262d3b] overflow-y-auto p-2.5 gap-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c6475] dark:text-[#94a3b8]">
          Pages
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close page thumbnails"
          className="w-5 h-5 rounded inline-flex items-center justify-center text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {Array.from({ length: pageCount }).map((_, idx) => {
        const pageNum = idx + 1;
        const snippet = lines
          .slice(idx * linesPerPage, (idx + 1) * linesPerPage)
          .slice(0, 6)
          .join(' ');
        const isActive = currentPage === pageNum;

        return (
          <button
            key={pageNum}
            type="button"
            onClick={() => onSelectPage(pageNum)}
            className="flex flex-col items-center gap-1 group"
          >
            <div
              className={`w-full aspect-[8.5/11] rounded bg-white border p-2 text-left overflow-hidden transition-all shadow-sm ${
                isActive
                  ? 'border-[#1d4ed8] ring-2 ring-[#bfdbfe] dark:ring-[#1e3a8a]'
                  : 'border-[#d5dae3] dark:border-[#262d3b] group-hover:border-[#60a5fa]'
              }`}
            >
              <div className="text-[6px] leading-[1.35] text-[#475569] line-clamp-[10] break-words">
                {snippet || '(Empty page)'}
              </div>
            </div>
            <span
              className={`text-[10.5px] font-mono tabular-nums ${
                isActive
                  ? 'text-[#1d4ed8] dark:text-[#60a5fa] font-semibold'
                  : 'text-[#5c6475] dark:text-[#94a3b8]'
              }`}
            >
              {pageNum}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
