import { Check, Command, Minus, Plus, SpellCheck } from 'lucide-react';
import { ZOOM_PRESETS, type DocumentStats } from '../types/editor';
import { AnchoredPopover } from './Dropdown';

interface StatusBarProps {
  stats: DocumentStats;
  currentPage?: number;
  trackChanges?: boolean;
  zoom: number;
  spellCheckEnabled: boolean;
  onZoomChange: (zoom: number) => void;
  onToggleSpellCheck: () => void;
  onOpenPalette?: () => void;
}

export function StatusBar({
  stats,
  currentPage = 1,
  trackChanges = false,
  zoom,
  spellCheckEnabled,
  onZoomChange,
  onToggleSpellCheck,
  onOpenPalette,
}: StatusBarProps) {
  const zoomPercent = Math.round(zoom * 100);

  const stepZoom = (delta: number) => {
    const next = Math.min(2, Math.max(0.5, Number((zoom + delta).toFixed(2))));
    onZoomChange(next);
  };

  return (
    <footer className="no-print hidden md:flex items-center justify-between h-8 px-4 bg-white dark:bg-[#161b24] border-t border-[#e2e5eb] dark:border-[#262d3b] text-[12px] text-[#5c6475] dark:text-[#94a3b8] shrink-0 select-none transition-colors">
      {/* Left: Quiet unboxed live metrics */}
      <div className="flex items-center gap-2 font-mono tabular-nums whitespace-nowrap">
        <span>{stats.words} words</span>
        <span aria-hidden="true" className="text-[#cbd2dc] dark:text-[#334155]">·</span>
        <span>{stats.characters} chars</span>
        <span aria-hidden="true" className="text-[#cbd2dc] dark:text-[#334155]">·</span>
        <span>Page {Math.min(Math.max(1, currentPage), Math.max(1, stats.estimatedPages))} of {stats.estimatedPages}</span>
        {stats.readingMinutes > 0 && (
          <>
            <span aria-hidden="true" className="text-[#cbd2dc] dark:text-[#334155]">·</span>
            <span>{stats.readingMinutes} min read</span>
          </>
        )}
        {trackChanges && (
          <>
            <span aria-hidden="true" className="text-[#cbd2dc] dark:text-[#334155]">·</span>
            <span className="font-sans text-[11px] font-medium text-[#15803d] dark:text-[#4ade80]">Suggesting</span>
          </>
        )}
      </div>

      {/* Right: Palette + Spellcheck toggle + Zoom control */}
      <div className="flex items-center gap-3">
        {onOpenPalette && (
          <button
            type="button"
            title="Command palette (Ctrl+Shift+P)"
            onClick={onOpenPalette}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11.5px] font-mono text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] whitespace-nowrap"
          >
            <Command className="w-3 h-3" />
            Ctrl+Shift+P
          </button>
        )}
        <button
          type="button"
          onClick={onToggleSpellCheck}
          aria-pressed={spellCheckEnabled}
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[12px] transition-colors whitespace-nowrap ${
            spellCheckEnabled
              ? 'text-[#1d4ed8] dark:text-[#60a5fa] hover:bg-[#eff4ff] dark:hover:bg-[#1e293b]'
              : 'text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
          }`}
        >
          <SpellCheck className="w-3.5 h-3.5" />
          Spell check {spellCheckEnabled ? 'on' : 'off'}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Zoom out"
            aria-label="Zoom out"
            disabled={zoom <= 0.5}
            onClick={() => stepZoom(-0.1)}
            className="w-6 h-6 rounded inline-flex items-center justify-center hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#141821] dark:hover:text-[#e8ecf4] disabled:opacity-35 transition-colors"
          >
            <Minus className="w-3 h-3" />
          </button>

          <AnchoredPopover
            title="Zoom level"
            align="right"
            panelWidth={96}
            triggerClassName="h-6 px-2 rounded font-mono tabular-nums text-[12px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
            trigger={<span>{zoomPercent}%</span>}
          >
            {(close) => (
              <div className="space-y-0.5">
                {ZOOM_PRESETS.map((val) => {
                  const pct = Math.round(val * 100);
                  const active = Math.abs(zoom - val) < 0.01;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        onZoomChange(val);
                        close();
                      }}
                      className={`w-full px-2 py-1 rounded flex items-center justify-between text-[12px] font-mono tabular-nums ${
                        active
                          ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] font-semibold'
                          : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                      }`}
                    >
                      <span>{pct}%</span>
                      {active && <Check className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>
            )}
          </AnchoredPopover>

          <button
            type="button"
            title="Zoom in"
            aria-label="Zoom in"
            disabled={zoom >= 2}
            onClick={() => stepZoom(0.1)}
            className="w-6 h-6 rounded inline-flex items-center justify-center hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#141821] dark:hover:text-[#e8ecf4] disabled:opacity-35 transition-colors"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
