import { X } from 'lucide-react';
import type { PageSetup } from '../types/editor';

interface PageThumbnailsPaneProps {
  open: boolean;
  pageCount: number;
  currentPage: number;
  plainText: string;
  pageSetup?: PageSetup;
  onSelectPage: (pageNumber: number) => void;
  onClose: () => void;
}

export function PageThumbnailsPane({
  open,
  pageCount,
  currentPage,
  plainText,
  pageSetup,
  onSelectPage,
  onClose,
}: PageThumbnailsPaneProps) {
  if (!open) return null;

  const isLandscape = pageSetup?.orientation === 'landscape';
  const w = pageSetup ? (isLandscape ? pageSetup.heightIn : pageSetup.widthIn) : 8.27;
  const h = pageSetup ? (isLandscape ? pageSetup.widthIn : pageSetup.heightIn) : 11.69;
  const ratio = `${w} / ${h}`;

  const lines = plainText.split('\n').filter((l) => l.trim().length > 0);
  const linesPerPage = Math.max(4, Math.ceil(lines.length / Math.max(1, pageCount)));

  return (
    <aside
      aria-label="Page thumbnails"
      className="no-print hidden md:flex flex-col w-[148px] shrink-0 bg-[#F8F9FB] dark:bg-[#14171D] border-r border-[#D9DDE3] dark:border-[#2A2F3A] overflow-y-auto p-2.5 gap-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B0000] dark:text-[#FCA5A5]">
          Pages ({pageCount})
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close page thumbnails"
          className="w-5 h-5 rounded inline-flex items-center justify-center text-[#666666] hover:text-[#252525] dark:hover:text-[#ECEEF2]"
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
              style={{ aspectRatio: ratio }}
              className={`w-full rounded-[2px] bg-white border p-2 text-left overflow-hidden transition-all shadow-sm ${
                isActive
                  ? 'border-[#8B0000] ring-2 ring-[#FBEAEA] dark:ring-[#5C1A1A]'
                  : 'border-[#D9DDE3] dark:border-[#2A2F3A] group-hover:border-[#1565C0]'
              }`}
            >
              <div className="text-[6px] leading-[1.35] text-[#555555] line-clamp-[10] break-words">
                {snippet || '(Empty page)'}
              </div>
            </div>
            <span
              className={`text-[10.5px] font-mono tabular-nums ${
                isActive
                  ? 'text-[#8B0000] dark:text-[#FCA5A5] font-bold'
                  : 'text-[#666666] dark:text-[#9AA3B2]'
              }`}
            >
              Page {pageNum}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
