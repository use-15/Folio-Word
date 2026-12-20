import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

interface AnchoredPopoverProps {
  trigger: ReactNode;
  triggerClassName?: string;
  title?: string;
  triggerAriaLabel?: string;
  panelWidth?: number;
  align?: 'left' | 'right';
  children: (close: () => void) => ReactNode;
  showChevron?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AnchoredPopover({
  trigger,
  triggerClassName = '',
  title,
  triggerAriaLabel,
  panelWidth = 220,
  align = 'left',
  children,
  showChevron = false,
  onOpenChange,
}: AnchoredPopoverProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const setOpenState = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const effectiveWidth = Math.min(panelWidth, vw - 16);
      let left = align === 'right' ? rect.right - effectiveWidth : rect.left;
      left = Math.max(8, Math.min(left, vw - effectiveWidth - 8));

      const estimatedHeight = panelRef.current?.offsetHeight || 240;
      let top = rect.bottom + 6;
      if (top + estimatedHeight > vh - 8 && rect.top - estimatedHeight - 6 > 8) {
        top = rect.top - estimatedHeight - 6;
      }
      setCoords({ top, left });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, panelWidth, align]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setOpenState(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenState(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title={title}
        aria-label={triggerAriaLabel || title}
        aria-expanded={open}
        aria-haspopup="true"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpenState(!open)}
        className={`inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
          open ? 'bg-[#eff4ff] text-[#1d4ed8]' : ''
        } ${triggerClassName}`}
      >
        {trigger}
        {showChevron && <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />}
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            style={{
              top: coords.top,
              left: coords.left,
              width: `min(${panelWidth}px, calc(100vw - 16px))`,
            }}
            className="no-print fixed z-50 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24] p-1.5 shadow-lg shadow-slate-900/10 dark:shadow-black/40 animate-pop-in"
          >
            {children(() => setOpenState(false))}
          </div>,
          document.body,
        )}
    </>
  );
}
