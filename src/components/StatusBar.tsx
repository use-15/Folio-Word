import {
  Accessibility,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  Globe,
  Minus,
  Plus,
  ShieldAlert,
  SpellCheck,
} from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  PAPER_SIZES,
  ZOOM_PRESETS,
  type DocViewMode,
  type DocumentStats,
  type PageSetup,
} from '../types/editor';
import { AnchoredPopover } from './Dropdown';

interface StatusBarProps {
  stats: DocumentStats;
  currentPage?: number;
  language?: string;
  paperSize?: PageSetup;
  onOpenPageSetup?: () => void;
  trackChanges?: boolean;
  restrictEditing?: boolean;
  docViewMode: DocViewMode;
  onDocViewModeChange: (mode: DocViewMode) => void;
  zoom: number;
  spellCheckEnabled: boolean;
  proofreadIssuesCount?: number;
  onZoomChange: (zoom: number) => void;
  onToggleSpellCheck: () => void;
  onOpenProofread?: () => void;
  onOpenStats?: () => void;
  onOpenGoTo?: () => void;
}

export function StatusBar({
  stats,
  currentPage = 1,
  language = 'en-US',
  paperSize,
  onOpenPageSetup,
  trackChanges = false,
  restrictEditing = false,
  docViewMode,
  onDocViewModeChange,
  zoom,
  spellCheckEnabled,
  proofreadIssuesCount = 0,
  onZoomChange,
  onToggleSpellCheck,
  onOpenProofread,
  onOpenStats,
  onOpenGoTo,
}: StatusBarProps) {
  const zoomPercent = Math.round(zoom * 100);
  const clampedPage = Math.min(Math.max(1, currentPage), Math.max(1, stats.estimatedPages));

  const stepZoom = (delta: number) => {
    const next = Math.min(2, Math.max(0.5, Number((zoom + delta).toFixed(2))));
    onZoomChange(next);
  };

  const langLabel =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language)?.label ||
    (language === 'en-GB'
      ? 'English (UK)'
      : language.startsWith('es')
        ? 'Spanish'
        : language.startsWith('fr')
          ? 'French'
          : language.startsWith('de')
            ? 'German'
            : language.startsWith('pt')
              ? 'Portuguese'
              : language.startsWith('it')
                ? 'Italian'
                : language.startsWith('ja')
                  ? 'Japanese'
                  : 'English (US)');

  const sizeLabel = paperSize
    ? PAPER_SIZES.find((s) => s.id === paperSize.size)?.label || 'Custom'
    : 'A4';
  const dispW = paperSize
    ? (paperSize.orientation === 'landscape' ? paperSize.heightIn : paperSize.widthIn).toFixed(1)
    : '8.3';
  const dispH = paperSize
    ? (paperSize.orientation === 'landscape' ? paperSize.widthIn : paperSize.heightIn).toFixed(1)
    : '11.7';

  return (
    <footer className="no-print hidden md:flex items-center justify-between h-7 px-3 bg-white dark:bg-[#1A1D24] text-[#666666] dark:text-[#9AA3B2] border-t border-[#D9DDE3] dark:border-[#2A2F3A] text-[11.5px] font-medium shrink-0 select-none">
      {/* Left: Page, Words, Paper Size, Language, Proofing, Accessibility */}
      <div className="flex items-center gap-3 whitespace-nowrap min-w-0">
        <button
          type="button"
          onClick={onOpenGoTo}
          title="Go to page"
          className="px-1.5 h-5 rounded-[4px] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] hover:text-[#252525] dark:hover:text-[#ECEEF2] font-mono tabular-nums transition-colors"
        >
          Page {clampedPage} of {stats.estimatedPages}
        </button>

        <button
          type="button"
          onClick={onOpenStats}
          title="Open word count & document statistics"
          className="px-1.5 h-5 rounded-[4px] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] hover:text-[#252525] dark:hover:text-[#ECEEF2] font-mono tabular-nums transition-colors"
        >
          {stats.words.toLocaleString()} words
        </button>

        {paperSize && (
          <button
            type="button"
            onClick={onOpenPageSetup}
            title={`Active paper size: ${sizeLabel} (${dispW}" × ${dispH}" ${paperSize.orientation}). Click to change.`}
            className="hidden lg:inline-flex items-center px-1.5 h-5 rounded-[4px] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] hover:text-[#252525] dark:hover:text-[#ECEEF2] font-mono tabular-nums text-[11px] transition-colors"
          >
            {sizeLabel} · {dispW}×{dispH}&quot;
          </button>
        )}

        <button
          type="button"
          onClick={onOpenProofread}
          title="Document proofing language"
          className="hidden xl:inline-flex items-center px-1.5 h-5 rounded-[4px] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] hover:text-[#252525] dark:hover:text-[#ECEEF2] transition-colors"
        >
          {langLabel}
        </button>

        <button
          type="button"
          onClick={() => (onOpenProofread ? onOpenProofread() : onToggleSpellCheck())}
          title={
            proofreadIssuesCount > 0
              ? `${proofreadIssuesCount} proofing suggestions found`
              : 'No proofing errors found'
          }
          className={`inline-flex items-center gap-1 px-1.5 h-5 rounded-[4px] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] transition-colors ${
            !spellCheckEnabled
              ? 'text-[#666666] dark:text-[#9AA3B2]'
              : proofreadIssuesCount > 0
                ? 'text-[#B45309] dark:text-[#FCD34D]'
                : 'text-[#1565C0] dark:text-[#60A5FA]'
          }`}
        >
          <SpellCheck className="w-3.5 h-3.5 shrink-0" />
          <span>
            {!spellCheckEnabled
              ? 'Spell check off'
              : proofreadIssuesCount > 0
                ? `${proofreadIssuesCount} proofing`
                : 'No proofing errors'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenProofread}
          title="Accessibility checker status"
          className="hidden xl:inline-flex items-center gap-1 px-1.5 h-5 rounded-[4px] text-[#15803D] dark:text-[#4ADE80] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] transition-colors"
        >
          <Accessibility className="w-3.5 h-3.5 shrink-0" />
          <span>Accessibility: Good to go</span>
        </button>

        {trackChanges && (
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#FFF4CC] text-[#3F2E00] border border-[#FFC107] text-[10.5px] font-semibold inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Track Changes: On
          </span>
        )}
        {restrictEditing && (
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EAF3FC] text-[#0D3B66] border border-[#1565C0]/30 text-[10.5px] font-semibold inline-flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" />
            Read Only
          </span>
        )}
      </div>

      {/* Right: View Shortcuts + Zoom Slider & Percentage */}
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="flex items-center gap-1 border-r border-[#D9DDE3] dark:border-[#2A2F3A] pr-2.5"
          role="group"
          aria-label="Document view modes"
        >
          {(
            [
              { id: 'read', label: 'Read Mode', icon: BookOpen },
              { id: 'print', label: 'Print Layout', icon: FileText },
              { id: 'web', label: 'Web Layout', icon: Globe },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = docViewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                title={mode.label}
                aria-label={mode.label}
                aria-pressed={active}
                onClick={() => onDocViewModeChange(mode.id)}
                className={`w-6 h-5 rounded-[4px] inline-flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-[#FBEAEA] dark:bg-[#4A1C1C] text-[#8B0000] dark:text-[#FCA5A5]'
                    : 'text-[#666666] dark:text-[#9AA3B2] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] hover:text-[#252525]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Zoom Slider */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            title="Zoom out"
            aria-label="Zoom out"
            disabled={zoom <= 0.5}
            onClick={() => stepZoom(-0.1)}
            className="w-5 h-5 rounded-[4px] inline-flex items-center justify-center hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] disabled:opacity-40"
          >
            <Minus className="w-3 h-3" />
          </button>

          <input
            type="range"
            min={50}
            max={200}
            step={5}
            aria-label="Zoom level slider"
            value={zoomPercent}
            onChange={(e) => onZoomChange(Number(e.target.value) / 100)}
            className="w-24 h-1 accent-[#8B0000] cursor-pointer"
          />

          <button
            type="button"
            title="Zoom in"
            aria-label="Zoom in"
            disabled={zoom >= 2}
            onClick={() => stepZoom(0.1)}
            className="w-5 h-5 rounded-[4px] inline-flex items-center justify-center hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] disabled:opacity-40"
          >
            <Plus className="w-3 h-3" />
          </button>

          <AnchoredPopover
            title="Zoom presets"
            align="right"
            panelWidth={96}
            triggerClassName="h-5 px-1.5 rounded-[4px] font-mono tabular-nums text-[11.5px] text-[#252525] dark:text-[#ECEEF2] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]"
            trigger={<span>{zoomPercent}%</span>}
          >
            {(close) => (
              <div className="space-y-0.5 text-[#252525] dark:text-[#ECEEF2]">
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
                          ? 'bg-[#FBEAEA] text-[#8B0000] font-semibold'
                          : 'hover:bg-[#F3F4F6] dark:hover:bg-[#232732]'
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
        </div>
      </div>
    </footer>
  );
}
