import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  CloudCheck,
  FilePlus2,
  FolderOpen,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Printer,
  Redo2,
  Save,
  Search,
  SlidersHorizontal,
  Sun,
  Undo2,
  UserPlus,
  Zap,
} from 'lucide-react';
import { formatSavedTime } from '../lib/storage';
import { AnchoredPopover } from './Dropdown';
import { PWAInstallButton } from './PWAInstall';

export interface QatOption {
  id: string;
  label: string;
}

export const ALL_QAT_OPTIONS: QatOption[] = [
  { id: 'save', label: 'Save' },
  { id: 'undo', label: 'Undo' },
  { id: 'redo', label: 'Redo' },
  { id: 'print', label: 'Print Preview' },
  { id: 'quickPrint', label: 'Quick Print' },
  { id: 'open', label: 'Open' },
  { id: 'new', label: 'New Document' },
];

interface TopBarProps {
  title: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onTitleChange: (title: string) => void;
  saveState: 'saved' | 'saving' | 'error';
  lastSavedAt: number;
  autoSave: boolean;
  onToggleAutoSave: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSaveNow: () => void;
  onPrintPreview: () => void;
  onQuickPrint: () => void;
  onOpenBackstage: () => void;
  onOpenOpenTab: () => void;
  onNewDocument: () => void;
  onOpenPalette: () => void;
  onOpenShare: () => void;
  commentsCount: number;
  onToggleComments: () => void;
  qatItems: string[];
  onToggleQatItem: (id: string) => void;
  onOpenMobileMenu: () => void;
  onToggleLeftDrawer: () => void;
  leftDrawerOpen: boolean;
  userEmail?: string;
}

export function TopBar(props: TopBarProps) {
  const { title, darkMode, saveState, lastSavedAt, autoSave, qatItems } = props;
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
        ? 'Error'
        : 'Saved';

  const saveTooltip =
    saveState === 'saving'
      ? 'Saving locally…'
      : saveState === 'error'
        ? 'Save failed — click Save to retry'
        : `Saved ${formatSavedTime(lastSavedAt)}`;

  const initials = (props.userEmail || 'LA')
    .split(/[@._\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'LA';

  const showQat = (id: string) => qatItems.includes(id);

  return (
    <div className="no-print shrink-0 select-none z-30">
      {/* A + B. UNIFIED DARK RED APPLICATION HEADER & QUICK ACCESS TOOLBAR */}
      <header className="bg-[#8B0000] dark:bg-[#5E0000] text-white min-h-[44px] px-2.5 md:px-3 py-1 flex items-center justify-between gap-2 md:gap-3 pt-safe border-b border-[#650000]">
        {/* Left: Brand + AutoSave + Integrated Quick Access Toolbar */}
        <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
          <button
            type="button"
            title="File backstage & documents"
            aria-label="Open File backstage"
            onClick={props.onOpenBackstage}
            className="flex items-center gap-1.5 pr-2 border-r border-white/20 hover:opacity-90 transition-opacity shrink-0"
          >
            <span className="w-6 h-6 rounded-[4px] bg-white text-[#8B0000] font-bold text-[13px] leading-none inline-flex items-center justify-center shadow-sm">
              W
            </span>
            <span className="text-[14px] font-semibold tracking-tight whitespace-nowrap hidden sm:inline">
              Word
            </span>
          </button>

          {/* AutoSave Toggle */}
          <div className="hidden lg:flex items-center gap-1.5 pr-2 border-r border-white/20 shrink-0">
            <span className="text-[11.5px] font-medium text-white/90 whitespace-nowrap">
              AutoSave
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={autoSave}
              aria-label="Toggle AutoSave"
              title={autoSave ? 'AutoSave is On (local storage)' : 'AutoSave is Off'}
              onClick={props.onToggleAutoSave}
              className={`w-8 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                autoSave ? 'bg-[#FFC107] justify-end' : 'bg-white/25 justify-start'
              }`}
            >
              <span className={`w-3 h-3 rounded-full ${autoSave ? 'bg-[#252525]' : 'bg-white'}`} />
            </button>
          </div>

          {/* Quick Access Toolbar Icons */}
          <nav aria-label="Quick Access Toolbar" className="hidden md:flex items-center gap-0.5 shrink-0">
            {showQat('save') && (
              <button
                type="button"
                aria-label="Save"
                title="Save (Ctrl+S)"
                onClick={props.onSaveNow}
                className="w-7 h-7 rounded-[4px] inline-flex items-center justify-center hover:bg-[#A61919] transition-colors"
              >
                <Save className="w-4 h-4" />
              </button>
            )}
            {showQat('undo') && (
              <button
                type="button"
                aria-label="Undo"
                title="Undo (Ctrl+Z)"
                disabled={!props.canUndo}
                onClick={props.onUndo}
                className="w-7 h-7 rounded-[4px] inline-flex items-center justify-center hover:bg-[#A61919] disabled:opacity-45 transition-colors"
              >
                <Undo2 className="w-4 h-4" />
              </button>
            )}
            {showQat('redo') && (
              <button
                type="button"
                aria-label="Redo"
                title="Redo (Ctrl+Y)"
                disabled={!props.canRedo}
                onClick={props.onRedo}
                className="w-7 h-7 rounded-[4px] inline-flex items-center justify-center hover:bg-[#A61919] disabled:opacity-45 transition-colors"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            )}
            {showQat('print') && (
              <button
                type="button"
                aria-label="Print"
                title="Print Preview (Ctrl+P)"
                onClick={props.onPrintPreview}
                className="hidden sm:inline-flex w-7 h-7 rounded-[4px] items-center justify-center hover:bg-[#A61919] transition-colors"
              >
                <Printer className="w-4 h-4" />
              </button>
            )}
            {showQat('quickPrint') && (
              <button
                type="button"
                aria-label="Quick Print"
                title="Quick Print"
                onClick={props.onQuickPrint}
                className="hidden xl:inline-flex w-7 h-7 rounded-[4px] items-center justify-center hover:bg-[#A61919] transition-colors"
              >
                <Zap className="w-4 h-4 text-[#FFC107]" />
              </button>
            )}
            {showQat('open') && (
              <button
                type="button"
                aria-label="Open Document"
                title="Open Document"
                onClick={props.onOpenOpenTab}
                className="hidden xl:inline-flex w-7 h-7 rounded-[4px] items-center justify-center hover:bg-[#A61919] transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
              </button>
            )}
            {showQat('new') && (
              <button
                type="button"
                aria-label="New Document"
                title="New Blank Document"
                onClick={props.onNewDocument}
                className="hidden xl:inline-flex w-7 h-7 rounded-[4px] items-center justify-center hover:bg-[#A61919] transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
              </button>
            )}

            <AnchoredPopover
              title="Customize Quick Access Toolbar"
              align="left"
              panelWidth={224}
              triggerClassName="w-6 h-7 rounded-[4px] text-white/90 hover:text-white hover:bg-[#A61919]"
              trigger={
                <span className="inline-flex items-center">
                  <ChevronDown className="w-3.5 h-3.5" />
                </span>
              }
            >
              {() => (
                <div className="p-1 space-y-0.5 text-[#252525] dark:text-[#ECEEF2]">
                  <div className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#666666] dark:text-[#9AA3B2] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3 h-3" />
                    Customize Quick Access
                  </div>
                  {ALL_QAT_OPTIONS.map((opt) => {
                    const checked = qatItems.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className="flex items-center justify-between px-2 py-1.5 rounded text-[12px] hover:bg-[#F3F4F6] dark:hover:bg-[#232732] cursor-pointer"
                      >
                        <span>{opt.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => props.onToggleQatItem(opt.id)}
                          className="accent-[#8B0000] w-3.5 h-3.5"
                        />
                      </label>
                    );
                  })}
                </div>
              )}
            </AnchoredPopover>
          </nav>
        </div>

        {/* Center: Document Title + Cloud Saved Badge + Tell Me Search */}
        <div className="flex items-center justify-center gap-2 md:gap-3 flex-1 min-w-0 max-w-2xl">
          <div className="flex items-center gap-1.5 min-w-0 flex-1 max-w-[260px]">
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
              className="min-w-0 flex-1 h-7 px-2 rounded-[4px] text-[12.5px] font-medium text-white bg-transparent hover:bg-[#A61919]/80 focus:bg-[#650000] focus:outline-none truncate placeholder:text-white/60 transition-colors"
            />
            <span
              title={saveTooltip}
              className={`hidden xl:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] text-[11px] font-medium whitespace-nowrap shrink-0 ${
                saveState === 'error'
                  ? 'bg-[#FFC107] text-[#252525] font-semibold'
                  : 'bg-[#650000] text-white/90'
              }`}
            >
              <CloudCheck className={`w-3 h-3 ${saveState === 'error' ? 'text-[#8B0000]' : 'text-[#FFC107]'}`} />
              <span>{saveLabel}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={props.onOpenPalette}
            title="Tell me what you want to do (Ctrl+Shift+P)"
            className="hidden md:flex items-center gap-2 h-7 flex-1 max-w-[260px] px-2.5 rounded-[4px] bg-[#650000] dark:bg-[#3F0000] border border-white/20 hover:border-[#FFC107]/70 text-white/75 hover:text-white text-[12px] shrink-0 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-white/80 shrink-0" />
            <span className="truncate flex-1 text-left">Tell me what you want to do…</span>
          </button>
        </div>

        {/* Right: Comments, Share, Theme Toggle, Profile Avatar */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={props.onToggleComments}
            title="Open comments pane"
            className="hidden sm:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] bg-[#A61919] hover:bg-[#650000] text-white text-[12px] font-medium transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Comments</span>
            {props.commentsCount > 0 && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#FFC107] text-[#252525] text-[10.5px] font-mono font-bold inline-flex items-center justify-center tabular-nums">
                {props.commentsCount}
              </span>
            )}
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={props.onOpenShare}
            className="hidden md:inline-flex items-center gap-1.5 h-7 px-3 rounded-[4px] bg-[#1565C0] hover:bg-[#2878C7] text-white text-[12px] font-medium transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>

          <button
            type="button"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={props.onToggleDarkMode}
            className="hidden md:inline-flex w-7 h-7 rounded-[4px] items-center justify-center hover:bg-[#A61919] text-white/90 transition-colors"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            title={props.userEmail || 'Local Author Account'}
            onClick={props.onOpenBackstage}
            className="hidden md:inline-flex relative items-center justify-center w-7 h-7 rounded-full bg-[#0D3B66] text-white border border-white/40 text-[11px] font-semibold shrink-0 hover:bg-[#1565C0] transition-colors"
          >
            <span>{initials}</span>
          </button>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-0.5">
            <button
              type="button"
              onClick={props.onToggleLeftDrawer}
              aria-label="Toggle documents drawer"
              className={`min-w-[40px] min-h-[40px] rounded inline-flex items-center justify-center ${
                props.leftDrawerOpen ? 'bg-[#650000]' : 'hover:bg-[#A61919]'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={props.onOpenMobileMenu}
              aria-label="Document & export options"
              className="min-w-[40px] min-h-[40px] rounded inline-flex items-center justify-center hover:bg-[#A61919]"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
