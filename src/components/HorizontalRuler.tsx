import { useRef } from 'react';
import type { PageSetup } from '../types/editor';

interface HorizontalRulerProps {
  pageSetup: PageSetup;
  zoom: number;
  onChangeMargins?: (patch: { left?: number; right?: number }) => void;
}

export function HorizontalRuler({ pageSetup, zoom, onChangeMargins }: HorizontalRulerProps) {
  const widthIn =
    pageSetup.orientation === 'landscape' ? pageSetup.heightIn : pageSetup.widthIn;
  const totalPx = widthIn * 96;
  const leftMarginPx = pageSetup.marginsIn.left * 96;
  const rightMarginPx = pageSetup.marginsIn.right * 96;
  const wholeInches = Math.ceil(widthIn);
  const draggingRef = useRef<'left' | 'right' | null>(null);

  const startDrag = (side: 'left' | 'right', e: React.PointerEvent) => {
    if (!onChangeMargins) return;
    e.preventDefault();
    draggingRef.current = side;
    const startX = e.clientX;
    const startVal = side === 'left' ? pageSetup.marginsIn.left : pageSetup.marginsIn.right;

    const onMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const dxIn = (ev.clientX - startX) / (96 * zoom);
      const raw = side === 'left' ? startVal + dxIn : startVal - dxIn;
      const clamped = Math.round(Math.min(2.5, Math.max(0.25, raw)) * 8) / 8;
      if (side === 'left') {
        onChangeMargins({ left: clamped });
      } else {
        onChangeMargins({ right: clamped });
      }
    };

    const onUp = () => {
      draggingRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      aria-label="Horizontal page ruler"
      className="no-print hidden md:flex justify-center bg-[#E8EAED] dark:bg-[#14161A] border-b border-[#D9DDE3] dark:border-[#2A2F3A] py-1.5 select-none shrink-0 overflow-hidden transition-colors"
    >
      <div
        style={{ width: `${totalPx * zoom}px` }}
        className="relative h-5 shrink-0"
      >
        <div
          style={{
            width: `${totalPx}px`,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
          }}
          className="relative h-5 bg-white dark:bg-[#1E222A] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[2px] overflow-visible"
        >
          {/* Left & Right margin shading */}
          <div
            style={{ width: `${leftMarginPx}px` }}
            className="absolute inset-y-0 left-0 bg-[#E8EAED]/80 dark:bg-[#14161A]/80 border-r border-[#8B0000]/50 dark:border-[#F87171]/40"
          />
          <div
            style={{ width: `${rightMarginPx}px` }}
            className="absolute inset-y-0 right-0 bg-[#E8EAED]/80 dark:bg-[#14161A]/80 border-l border-[#8B0000]/50 dark:border-[#F87171]/40"
          />

          {/* Inch ticks & labels */}
          {Array.from({ length: wholeInches * 4 + 1 }).map((_, idx) => {
            const inches = idx / 4;
            if (inches > widthIn) return null;
            const left = inches * 96;
            const isWhole = idx % 4 === 0;
            const isHalf = idx % 2 === 0 && !isWhole;
            return (
              <div
                key={idx}
                style={{ left: `${left}px` }}
                className="absolute bottom-0 flex flex-col items-center -translate-x-1/2 pointer-events-none"
              >
                {isWhole && inches > 0 && inches < widthIn && (
                  <span className="text-[9px] font-mono tabular-nums text-[#5c6475] dark:text-[#94a3b8] leading-none mb-[2px]">
                    {inches}
                  </span>
                )}
                <span
                  className={`w-px bg-[#94a3b8] dark:bg-[#475569] ${
                    isWhole ? 'h-2' : isHalf ? 'h-1.5' : 'h-1 opacity-60'
                  }`}
                />
              </div>
            );
          })}

          {/* Draggable left margin handle */}
          {onChangeMargins && (
            <button
              type="button"
              title={`Left margin: ${pageSetup.marginsIn.left.toFixed(2)}" (drag to adjust)`}
              aria-label="Drag left margin"
              onPointerDown={(e) => startDrag('left', e)}
              style={{ left: `${leftMarginPx}px` }}
              className="absolute -bottom-0.5 -translate-x-1/2 w-3 h-3 cursor-ew-resize group z-10 flex items-center justify-center"
            >
              <span className="block w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-[#8B0000] dark:border-b-[#F87171] group-hover:scale-110 transition-transform" />
            </button>
          )}

          {/* Draggable right margin handle */}
          {onChangeMargins && (
            <button
              type="button"
              title={`Right margin: ${pageSetup.marginsIn.right.toFixed(2)}" (drag to adjust)`}
              aria-label="Drag right margin"
              onPointerDown={(e) => startDrag('right', e)}
              style={{ right: `${rightMarginPx}px` }}
              className="absolute -bottom-0.5 translate-x-1/2 w-3 h-3 cursor-ew-resize group z-10 flex items-center justify-center"
            >
              <span className="block w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-[#8B0000] dark:border-b-[#F87171] group-hover:scale-110 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
