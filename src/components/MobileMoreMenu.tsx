import {
  BookOpen,
  Command,
  Download,
  FilePlus2,
  FolderOpen,
  GitCompare,
  HardDriveDownload,
  ListTree,
  MessageSquare,
  Moon,
  Printer,
  Quote,
  Search,
  Settings2,
  Share2,
  Sigma,
  SpellCheck,
  Sun,
  X,
} from 'lucide-react';
import { formatSavedTime } from '../lib/storage';
import type { DocumentStats } from '../types/editor';
import { PWAInstallMenuItem } from './PWAInstall';

interface MobileMoreMenuProps {
  open: boolean;
  onClose: () => void;
  stats: DocumentStats;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  spellCheckEnabled: boolean;
  lastSavedAt: number;
  onToggleSpellCheck: () => void;
  onOpenLibrary: () => void;
  onOpenOutline: () => void;
  onOpenFind: () => void;
  onOpenProofread: () => void;
  onOpenDictionary: () => void;
  onOpenComments: () => void;
  onOpenPageSetup: () => void;
  onOpenHeaderFooter: () => void;
  onNewDocument: () => void;
  onExportDocx: () => void;
  onExportHtml: () => void;
  onExportMarkdown: () => void;
  onOpenPrintPreview: () => void;
  trackChanges?: boolean;
  onToggleTrackChanges?: () => void;
  onOpenPalette?: () => void;
  onOpenFootnotes?: () => void;
  onOpenMath?: () => void;
  onOpenCitations?: () => void;
  onOpenCompare?: () => void;
  onOpenBackup?: () => void;
  onOpenInstallGuide?: () => void;
  onOpenShare?: () => void;
}

export function MobileMoreMenu(props: MobileMoreMenuProps) {
  if (!props.open) return null;

  const closeAnd = (fn: () => void) => {
    props.onClose();
    fn();
  };

  return (
    <div className="no-print md:hidden fixed inset-0 z-50 flex flex-col justify-end">
      <div
        onClick={props.onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Document options"
        className="relative bg-white dark:bg-[#161b24] rounded-t-2xl border-t border-[#e2e5eb] dark:border-[#262d3b] shadow-2xl px-4 pt-2.5 pb-6 max-h-[84vh] overflow-y-auto animate-sheet-up pb-safe"
      >
        <div className="w-10 h-1 bg-[#d5dae3] dark:bg-[#334155] rounded-full mx-auto mb-2.5" />
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#141821] dark:text-[#e8ecf4]">Document & Export</h2>
            <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8] tabular-nums">
              Saved {formatSavedTime(props.lastSavedAt)} · {props.stats.words} words · {props.stats.estimatedPages}p
            </p>
          </div>
          <button
            type="button"
            aria-label="Close options"
            onClick={props.onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] mb-3 text-center">
          <div>
            <div className="text-[15px] font-semibold font-mono tabular-nums text-[#141821] dark:text-[#e8ecf4]">{props.stats.words}</div>
            <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">Words</div>
          </div>
          <div>
            <div className="text-[15px] font-semibold font-mono tabular-nums text-[#141821] dark:text-[#e8ecf4]">{props.stats.characters}</div>
            <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">Chars</div>
          </div>
          <div>
            <div className="text-[15px] font-semibold font-mono tabular-nums text-[#141821] dark:text-[#e8ecf4]">{props.stats.readingGrade}</div>
            <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">Level</div>
          </div>
        </div>

        {props.onOpenInstallGuide && (
          <PWAInstallMenuItem
            onOpenGuide={() => closeAnd(props.onOpenInstallGuide!)}
          />
        )}

        {/* Quick grid */}
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          <button type="button" onClick={() => closeAnd(props.onOpenLibrary)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Files & Templates
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenOutline)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <ListTree className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Outline
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenFind)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <Search className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Find & Replace
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenProofread)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <SpellCheck className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Proofread
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenDictionary)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Dictionary
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenComments)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Comments
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenPageSetup)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Page setup
          </button>
          <button type="button" onClick={() => closeAnd(props.onOpenHeaderFooter)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Header/Footer
          </button>
          {props.onOpenFootnotes && (
            <button type="button" onClick={() => closeAnd(props.onOpenFootnotes!)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Footnotes
            </button>
          )}
          {props.onOpenMath && (
            <button type="button" onClick={() => closeAnd(props.onOpenMath!)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
              <Sigma className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Math LaTeX
            </button>
          )}
          {props.onOpenCitations && (
            <button type="button" onClick={() => closeAnd(props.onOpenCitations!)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
              <Quote className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Citations
            </button>
          )}
          {props.onOpenCompare && (
            <button type="button" onClick={() => closeAnd(props.onOpenCompare!)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Compare
            </button>
          )}
          {props.onOpenPalette && (
            <button type="button" onClick={() => closeAnd(props.onOpenPalette!)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
              <Command className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Commands
            </button>
          )}
          {props.onOpenBackup && (
            <button type="button" onClick={() => closeAnd(props.onOpenBackup!)} className="h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center gap-2">
              <HardDriveDownload className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Backup
            </button>
          )}
        </div>

        {/* Share & Export actions */}
        {props.onOpenShare && (
          <button
            type="button"
            onClick={() => closeAnd(props.onOpenShare!)}
            className="w-full h-11 px-3 rounded-lg bg-[#1565C0] hover:bg-[#2878C7] text-white text-[13px] font-semibold flex items-center justify-center gap-2 mb-3"
          >
            <Share2 className="w-4 h-4" />
            Share File (WhatsApp, imo, Messenger)
          </button>
        )}
        <p className="text-[11.5px] font-medium text-[#5c6475] dark:text-[#94a3b8] mb-1.5">Export</p>
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          <button
            type="button"
            onClick={() => closeAnd(props.onExportDocx)}
            className="h-11 px-3 rounded-lg bg-[#8B0000] hover:bg-[#A61919] text-white text-[13px] font-medium flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Word (.docx)
          </button>
          <button
            type="button"
            onClick={() => closeAnd(props.onOpenPrintPreview)}
            className="h-11 px-3 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] text-[13px] font-medium flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print / PDF
          </button>
          <button
            type="button"
            onClick={() => closeAnd(props.onExportHtml)}
            className="h-10 px-3 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] text-[12.5px] font-medium"
          >
            HTML (.html)
          </button>
          <button
            type="button"
            onClick={() => closeAnd(props.onExportMarkdown)}
            className="h-10 px-3 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] text-[12.5px] font-medium"
          >
            Markdown (.md)
          </button>
        </div>

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={props.onToggleDarkMode}
            className="w-full h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] flex items-center justify-between text-[13px] font-medium"
          >
            <span className="inline-flex items-center gap-2">
              {props.darkMode ? <Sun className="w-4 h-4 text-[#fbbf24]" /> : <Moon className="w-4 h-4 text-[#5c6475]" />}
              Studio appearance
            </span>
            <span className="text-[#1565C0] dark:text-[#60A5FA]">
              {props.darkMode ? 'Dark' : 'Light'}
            </span>
          </button>
          <button
            type="button"
            onClick={props.onToggleSpellCheck}
            className="w-full h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] flex items-center justify-between text-[13px] font-medium"
          >
            <span>Browser spell check</span>
            <span className={props.spellCheckEnabled ? 'text-[#1565C0] dark:text-[#60A5FA]' : 'text-[#5c6475] dark:text-[#94a3b8]'}>
              {props.spellCheckEnabled ? 'On' : 'Off'}
            </span>
          </button>
          {props.onToggleTrackChanges && (
            <button
              type="button"
              onClick={props.onToggleTrackChanges}
              className="w-full h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] flex items-center justify-between text-[13px] font-medium"
            >
              <span>Track changes (suggesting)</span>
              <span className={props.trackChanges ? 'text-[#15803d] dark:text-[#4ade80]' : 'text-[#5c6475] dark:text-[#94a3b8]'}>
                {props.trackChanges ? 'On' : 'Off'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => closeAnd(props.onNewDocument)}
            className="w-full h-11 px-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] flex items-center gap-2 text-[13px] font-medium"
          >
            <FilePlus2 className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> New blank document
          </button>
        </div>
      </div>
    </div>
  );
}
