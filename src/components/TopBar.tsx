import { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileCode2,
  FileDown,
  FileText,
  FolderOpen,
  Moon,
  MoreHorizontal,
  PanelRight,
  Printer,
  Star,
  Sun,
} from 'lucide-react';
import { formatSavedTime } from '../lib/storage';
import { AnchoredPopover } from './Dropdown';

interface TopBarProps {
  title: string;
  starred: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onTitleChange: (title: string) => void;
  onToggleStar: () => void;
  saveState: 'saved' | 'saving' | 'error';
  lastSavedAt: number;
  leftDrawerOpen: boolean;
  rightDrawerOpen: boolean;
  onToggleLeftDrawer: () => void;
  onToggleRightDrawer: () => void;
  onExportDocx: () => void;
  onExportHtml: () => void;
  onExportMarkdown: () => void;
  onExportText: () => void;
  onOpenPrintPreview: () => void;
  onOpenMobileMenu: () => void;
}

export function TopBar(props: TopBarProps) {
  const { title, starred, darkMode, saveState, lastSavedAt } = props;
  const [draftTitle, setDraftTitle] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftTitle(title);
  }, [title]);

  const commitTitle = () => {
    const cleaned = draftTitle.trim() || 'Untitled Document';
    setDraftTitle(cleaned);
    if (cleaned !== title) {
      props.onTitleChange(cleaned);
    }
  };

  const saveLabel =
    saveState === 'saving'
      ? 'Saving…'
      : saveState === 'error'
        ? 'Save failed'
        : `Saved ${formatSavedTime(lastSavedAt)}`;

  return (
    <header className="no-print sticky top-0 z-30 bg-white dark:bg-[#161b24] border-b border-[#e2e5eb] dark:border-[#262d3b] h-12 px-2 md:px-4 flex items-center justify-between gap-2 md:gap-4 shrink-0 pt-safe transition-colors">
      {/* Left: Library trigger + wordmark (hidden on ultra-narrow mobile so title breathes) + inline document title */}
      <div className="flex items-center gap-1.5 md:gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          title="Documents & Outline"
          aria-label="Toggle documents sidebar"
          aria-pressed={props.leftDrawerOpen}
          onClick={props.onToggleLeftDrawer}
          className={`min-w-[40px] min-h-[40px] md:min-w-[32px] md:min-h-[32px] md:w-8 md:h-8 rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
            props.leftDrawerOpen
              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
              : 'text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
        </button>

        <span className="hidden sm:inline text-[16px] font-bold tracking-[-0.025em] text-[#141821] dark:text-[#e8ecf4] whitespace-nowrap shrink-0 select-none">
          Folio
        </span>

        <span aria-hidden="true" className="hidden sm:inline h-4 w-px bg-[#e2e5eb] dark:bg-[#262d3b] shrink-0 mx-0.5" />

        <input
          ref={inputRef}
          type="text"
          value={draftTitle}
          aria-label="Document title"
          onChange={(e) => setDraftTitle(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') inputRef.current?.blur();
            if (e.key === 'Escape') {
              setDraftTitle(title);
              inputRef.current?.blur();
            }
          }}
          placeholder="Untitled Document"
          className="min-w-0 flex-1 max-w-[300px] h-8 px-2 rounded-md text-[13.5px] font-medium text-[#141821] dark:text-[#e8ecf4] bg-transparent hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] focus:bg-[#f4f5f7] dark:focus:bg-[#1f2633] focus:outline-none truncate transition-colors"
        />

        <button
          type="button"
          title={starred ? 'Remove star' : 'Star document'}
          aria-label={starred ? 'Remove star' : 'Star document'}
          aria-pressed={starred}
          onClick={props.onToggleStar}
          className="hidden sm:inline-flex w-7 h-7 rounded-md items-center justify-center text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#d97706] shrink-0 transition-colors"
        >
          <Star className={`w-3.5 h-3.5 ${starred ? 'fill-[#f59e0b] text-[#d97706]' : ''}`} />
        </button>
      </div>

      {/* Right: Desktop controls */}
      <div className="hidden md:flex items-center gap-2 shrink-0">
        <span
          className={`text-[12px] whitespace-nowrap tabular-nums mr-1 ${
            saveState === 'error' ? 'text-[#dc2626] font-medium' : 'text-[#5c6475] dark:text-[#94a3b8]'
          }`}
        >
          {saveLabel}
        </span>

        <button
          type="button"
          title={darkMode ? 'Switch to light studio' : 'Switch to dark studio'}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={props.onToggleDarkMode}
          className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#141821] dark:hover:text-[#e8ecf4] transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          title="Proofread, Dictionary & Comments"
          aria-label="Toggle review sidebar"
          aria-pressed={props.rightDrawerOpen}
          onClick={props.onToggleRightDrawer}
          className={`h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
            props.rightDrawerOpen
              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
              : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
          }`}
        >
          <PanelRight className="w-3.5 h-3.5" />
          Review
        </button>

        <AnchoredPopover
          title="Export document"
          align="right"
          panelWidth={236}
          showChevron
          triggerClassName="h-8 px-3 rounded-md bg-[#1d4ed8] text-white hover:bg-[#1e40af] text-[12.5px] font-medium"
          trigger={
            <span className="inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" />
              Export
            </span>
          }
        >
          {(close) => (
            <div className="space-y-0.5 p-0.5">
              <button
                type="button"
                onClick={() => {
                  props.onExportDocx();
                  close();
                }}
                className="w-full px-2.5 py-2 rounded-md flex items-center gap-2.5 text-left text-[12.5px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
              >
                <FileDown className="w-4 h-4 text-[#1d4ed8] dark:text-[#60a5fa] shrink-0" />
                <div>
                  <div className="font-medium leading-tight">Word Document (.docx)</div>
                  <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">Images, merged tables & lists</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  props.onOpenPrintPreview();
                  close();
                }}
                className="w-full px-2.5 py-2 rounded-md flex items-center gap-2.5 text-left text-[12.5px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
              >
                <Printer className="w-4 h-4 text-[#374151] dark:text-[#94a3b8] shrink-0" />
                <div>
                  <div className="font-medium leading-tight">Print / PDF Preview</div>
                  <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">Margins, headers & breaks</div>
                </div>
              </button>
              <div className="my-1 border-t border-[#e2e5eb] dark:border-[#262d3b]" />
              <button
                type="button"
                onClick={() => {
                  props.onExportHtml();
                  close();
                }}
                className="w-full px-2.5 py-1.5 rounded-md flex items-center gap-2.5 text-left text-[12.5px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
              >
                <FileCode2 className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8] shrink-0" />
                <span>HTML Web Page (.html)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  props.onExportMarkdown();
                  close();
                }}
                className="w-full px-2.5 py-1.5 rounded-md flex items-center gap-2.5 text-left text-[12.5px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
              >
                <FileText className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8] shrink-0" />
                <span>Markdown (.md)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  props.onExportText();
                  close();
                }}
                className="w-full px-2.5 py-1.5 rounded-md flex items-center gap-2.5 text-left text-[12.5px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
              >
                <FileText className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8] shrink-0" />
                <span>Plain Text (.txt)</span>
              </button>
            </div>
          )}
        </AnchoredPopover>
      </div>

      {/* Right: Mobile menu trigger */}
      <div className="flex md:hidden items-center shrink-0">
        <button
          type="button"
          onClick={props.onOpenMobileMenu}
          aria-label="Document & export options"
          className="min-w-[44px] min-h-[44px] -mr-1.5 rounded-md inline-flex items-center justify-center text-[#374151] dark:text-[#cbd5e1] active:bg-[#f0f2f5] dark:active:bg-[#1f2633]"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
