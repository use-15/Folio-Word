import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpDown,
  ArrowUpToLine,
  BarChart3,
  Bold,
  BookOpen,
  Calendar,
  CaseSensitive,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clipboard,
  Code2,
  Columns2,
  Command,
  Copy,
  FileEdit,
  FileText,
  FlipHorizontal2,
  GitCompare,
  HardDriveDownload,
  Hash,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Keyboard,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Merge,
  MessageSquarePlus,
  Minus,
  PaintBucket,
  Paintbrush,
  Palette,
  PanelLeft,
  Pilcrow,
  Plus,
  Quote,
  Redo2,
  RemoveFormatting,
  Ruler,
  Scissors,
  Search,
  SeparatorHorizontal,
  Settings2,
  Sigma,
  SlidersHorizontal,
  SpellCheck,
  Split,
  Stamp,
  Strikethrough,
  Subscript,
  Superscript,
  TableProperties,
  Trash2,
  Underline,
  Undo2,
} from 'lucide-react';
import {
  applyBandedRows,
  applyTableBorders,
  distributeColumnsEvenly,
  setCellVerticalAlign,
  sortTableByActiveColumn,
} from '../lib/tableActions';
import {
  CELL_SHADING_SWATCHES,
  FONT_SIZE_PRESETS,
  HIGHLIGHT_COLOR_SWATCHES,
  LINE_SPACING_PRESETS,
  MARGIN_PRESETS,
  PAPER_SIZES,
  STYLE_OPTIONS,
  TEXT_COLOR_SWATCHES,
  THEME_PRESETS,
  type FormatPainterState,
  type PageSetup,
  type RibbonTab,
} from '../types/editor';
import {
  applyBlockStyle,
  applyIndent,
  clearAllFormatting,
  copySelectionText,
  getActiveFontLabel,
  getActiveFontSize,
  getActiveStyle,
  insertDateStamp,
  insertTableOfContents,
  pastePlainText,
  stepFontSize,
  transformSelectionCase,
} from '../lib/editorActions';
import { ColorPickerPopover } from './ColorPickerPopover';
import { AnchoredPopover } from './Dropdown';
import { FontPickerMenu } from './FontPickerMenu';
import { TableGridPicker } from './TableGridPicker';

interface FormattingToolbarProps {
  editor: Editor;
  activeTab: RibbonTab;
  onTabChange: (tab: RibbonTab) => void;
  ribbonCollapsed: boolean;
  onToggleRibbonCollapsed: () => void;
  recentFonts: string[];
  onSelectFont: (label: string, value: string) => void;
  formatPainter: FormatPainterState | null;
  onToggleFormatPainter: () => void;
  pageSetup: PageSetup;
  onUpdatePageSetup: (patch: Partial<PageSetup>) => void;
  viewMode: 'page' | 'web';
  onViewModeChange: (mode: 'page' | 'web') => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  showFormattingMarks: boolean;
  onToggleFormattingMarks: () => void;
  spellCheckEnabled: boolean;
  onToggleSpellCheck: () => void;
  smartTypography: boolean;
  onToggleSmartTypography: () => void;
  onOpenFind: () => void;
  onOpenLinkModal: () => void;
  onOpenImageModal: () => void;
  onOpenSymbolsModal: () => void;
  onOpenPageSetupModal: () => void;
  onOpenHeaderFooterModal: () => void;
  onOpenStatsModal: () => void;
  onOpenShortcutsModal: () => void;
  onOpenOutline: () => void;
  onOpenProofread: () => void;
  onOpenDictionary: () => void;
  onAddComment: () => void;
  onEnterFocusMode: () => void;
  onApplyTheme: (fontFamily: string, pageBg: string) => void;
  onNotify: (message: string, tone?: 'default' | 'error') => void;
  // Phase B–E optional extensions
  showThumbnails?: boolean;
  onToggleThumbnails?: () => void;
  trackChanges?: boolean;
  onToggleTrackChanges?: () => void;
  onAcceptAllChanges?: () => void;
  onRejectAllChanges?: () => void;
  showLineNumbers?: boolean;
  onToggleLineNumbers?: () => void;
  onOpenPalette?: () => void;
  onOpenTypographyModal?: () => void;
  onOpenFootnotesModal?: () => void;
  onOpenMathModal?: () => void;
  onOpenCitationsModal?: () => void;
  onOpenSectionModal?: () => void;
  onOpenCompareModal?: () => void;
  onOpenBackupModal?: () => void;
  onCreateChartFromTable?: () => void;
}

function ToolBtn({
  active = false,
  disabled = false,
  title,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  title: string;
  label?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active || undefined}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`${
        label ? 'h-8 px-2.5 gap-1.5 text-[12.5px] font-medium' : 'h-8 w-8'
      } rounded-md inline-flex items-center justify-center shrink-0 whitespace-nowrap transition-colors duration-150 ${
        active
          ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
          : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
      } disabled:opacity-35 disabled:pointer-events-none`}
    >
      {children}
      {label && <span>{label}</span>}
    </button>
  );
}

function Divider() {
  return <span aria-hidden="true" className="h-5 w-px bg-[#e2e5eb] dark:bg-[#262d3b] mx-1 shrink-0" />;
}

const RIBBON_TABS: { id: RibbonTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'insert', label: 'Insert' },
  { id: 'layout', label: 'Layout' },
  { id: 'review', label: 'Review' },
  { id: 'view', label: 'View' },
];

export function FormattingToolbar(props: FormattingToolbarProps) {
  const { editor, activeTab, onTabChange, ribbonCollapsed, onNotify } = props;
  const activeStyle = getActiveStyle(editor);
  const activeFontLabel = getActiveFontLabel(editor);
  const activeFontSize = getActiveFontSize(editor);
  const activeTextColor = (editor.getAttributes('textStyle').color as string) || null;
  const activeHighlight = (editor.getAttributes('highlight').color as string) || null;
  const activeLineHeight =
    (editor.getAttributes('paragraph').lineHeight as string) ||
    (editor.getAttributes('heading').lineHeight as string) ||
    '1.55';
  const hasSelection = !editor.state.selection.empty;
  const inTable = editor.isActive('table');

  return (
    <div className="no-print hidden md:flex flex-col bg-white dark:bg-[#161b24] border-b border-[#e2e5eb] dark:border-[#262d3b] shrink-0 transition-colors">
      {/* Slim Ribbon Tab Strip */}
      <div className="flex items-center justify-between px-4 border-b border-[#eef0f4] dark:border-[#212836] h-8">
        <div role="tablist" aria-label="Toolbar tabs" className="flex items-center gap-1">
          {RIBBON_TABS.map((tab) => {
            const selected = activeTab === tab.id && !ribbonCollapsed;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onTabChange(tab.id);
                  if (ribbonCollapsed) props.onToggleRibbonCollapsed();
                }}
                className={`relative h-8 px-3 text-[12px] font-medium whitespace-nowrap transition-colors ${
                  selected
                    ? 'text-[#1d4ed8] dark:text-[#60a5fa]'
                    : 'text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
                }`}
              >
                {tab.label}
                {selected && (
                  <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#1d4ed8] dark:bg-[#60a5fa] rounded-t" />
                )}
              </button>
            );
          })}

          {inTable && (
            <span className="ml-2 text-[11.5px] font-medium text-[#1d4ed8] dark:text-[#60a5fa] inline-flex items-center gap-1">
              <TableProperties className="w-3.5 h-3.5" />
              Table
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Find and replace (Ctrl+F)"
            onClick={props.onOpenFind}
            className="h-6 px-2 rounded text-[11.5px] text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Search className="w-3 h-3" />
            Find
          </button>
          <button
            type="button"
            title={ribbonCollapsed ? 'Expand toolbar' : 'Collapse toolbar'}
            aria-label={ribbonCollapsed ? 'Expand toolbar' : 'Collapse toolbar'}
            onClick={props.onToggleRibbonCollapsed}
            className="h-6 w-6 rounded text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] inline-flex items-center justify-center"
          >
            {ribbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Ribbon Action Row */}
      {!ribbonCollapsed && (
        <div
          role="toolbar"
          aria-label={`${activeTab} toolbar`}
          className="flex items-center justify-center px-3 h-11 overflow-x-auto no-scrollbar"
        >
          <div className="flex items-center gap-0.5 max-w-full">
            {activeTab === 'home' && (
              <>
                <ToolBtn title="Undo (Ctrl+Z)" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
                  <Undo2 className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Redo (Ctrl+Y)" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
                  <Redo2 className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn
                  title={props.formatPainter?.active ? 'Format painter active — select text to apply' : 'Format painter'}
                  active={Boolean(props.formatPainter?.active)}
                  onClick={props.onToggleFormatPainter}
                >
                  <Paintbrush className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn
                  title="Cut (Ctrl+X)"
                  disabled={!hasSelection}
                  onClick={() => copySelectionText(editor, true, (m) => onNotify(m), (m) => onNotify(m, 'error'))}
                >
                  <Scissors className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn
                  title="Copy (Ctrl+C)"
                  disabled={!hasSelection}
                  onClick={() => copySelectionText(editor, false, (m) => onNotify(m), (m) => onNotify(m, 'error'))}
                >
                  <Copy className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Paste as plain text" onClick={() => pastePlainText(editor, (m) => onNotify(m, 'error'))}>
                  <Clipboard className="w-3.5 h-3.5" />
                </ToolBtn>

                <Divider />

                {/* Style */}
                <AnchoredPopover
                  title="Text style"
                  panelWidth={228}
                  showChevron
                  triggerClassName="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] min-w-[96px] justify-between"
                  trigger={<span className="truncate max-w-[76px]">{activeStyle.shortLabel}</span>}
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {STYLE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            applyBlockStyle(editor, opt.id);
                            close();
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left ${
                            activeStyle.id === opt.id
                              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                              : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                          }`}
                        >
                          <span className={opt.previewClass}>{opt.label}</span>
                          <span className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">
                            {activeStyle.id === opt.id ? <Check className="w-3.5 h-3.5" /> : opt.hint}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                {/* Searchable 45-font picker */}
                <AnchoredPopover
                  title="Font family (45 fonts)"
                  panelWidth={280}
                  showChevron
                  triggerClassName="h-8 px-2 rounded-md text-[12.5px] font-medium text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] min-w-[118px] justify-between"
                  trigger={<span className="truncate max-w-[96px]">{activeFontLabel}</span>}
                >
                  {(close) => (
                    <FontPickerMenu
                      activeFontLabel={activeFontLabel}
                      recentFonts={props.recentFonts}
                      onSelect={(label, value) => props.onSelectFont(label, value)}
                      close={close}
                    />
                  )}
                </AnchoredPopover>

                {/* Font size stepper */}
                <div className="inline-flex items-center border border-[#e2e5eb] dark:border-[#262d3b] rounded-md h-7 mx-0.5 bg-white dark:bg-[#0e1117] shrink-0">
                  <button
                    type="button"
                    title="Decrease font size"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => stepFontSize(editor, -1)}
                    className="w-6 h-full inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] rounded-l-md"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <AnchoredPopover
                    title="Font size"
                    panelWidth={84}
                    triggerClassName="h-full px-1.5 min-w-[32px] text-[12px] font-mono tabular-nums text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] border-x border-[#e2e5eb] dark:border-[#262d3b]"
                    trigger={<span>{activeFontSize}</span>}
                  >
                    {(close) => (
                      <div className="max-h-60 overflow-y-auto space-y-0.5">
                        {FONT_SIZE_PRESETS.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              editor.chain().focus().setFontSize(`${sz}pt`).run();
                              close();
                            }}
                            className={`w-full px-2 py-1 text-[12px] font-mono tabular-nums rounded text-center ${
                              activeFontSize === sz
                                ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] font-semibold'
                                : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                            }`}
                          >
                            {sz} pt
                          </button>
                        ))}
                      </div>
                    )}
                  </AnchoredPopover>
                  <button
                    type="button"
                    title="Increase font size"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => stepFontSize(editor, 1)}
                    className="w-6 h-full inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] rounded-r-md"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <Divider />

                <ToolBtn title="Bold (Ctrl+B)" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
                  <Bold className="w-4 h-4" strokeWidth={2.25} />
                </ToolBtn>
                <ToolBtn title="Italic (Ctrl+I)" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
                  <Italic className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Underline (Ctrl+U)" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
                  <Underline className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
                  <Strikethrough className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Subscript (Ctrl+,)" active={editor.isActive('subscript')} onClick={() => editor.chain().focus().toggleSubscript().run()}>
                  <Subscript className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Superscript (Ctrl+.)" active={editor.isActive('superscript')} onClick={() => editor.chain().focus().toggleSuperscript().run()}>
                  <Superscript className="w-4 h-4" />
                </ToolBtn>

                <AnchoredPopover
                  title="Change case"
                  panelWidth={160}
                  triggerClassName="h-8 w-8 rounded-md text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
                  trigger={<CaseSensitive className="w-4 h-4" />}
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {(
                        [
                          { id: 'upper', label: 'UPPERCASE' },
                          { id: 'lower', label: 'lowercase' },
                          { id: 'title', label: 'Title Case' },
                          { id: 'sentence', label: 'Sentence case' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            if (!transformSelectionCase(editor, m.id)) {
                              onNotify('Select text first to change case');
                            }
                            close();
                          }}
                          className="w-full px-2.5 py-1.5 text-left text-[12.5px] rounded-md text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                <ColorPickerPopover
                  title="Text color"
                  variant="text"
                  activeColor={activeTextColor}
                  swatches={TEXT_COLOR_SWATCHES}
                  onSelect={(c) => (c ? editor.chain().focus().setColor(c).run() : editor.chain().focus().unsetColor().run())}
                />
                <ColorPickerPopover
                  title="Highlight color"
                  variant="highlight"
                  activeColor={activeHighlight}
                  swatches={HIGHLIGHT_COLOR_SWATCHES}
                  onSelect={(c) =>
                    c ? editor.chain().focus().setHighlight({ color: c }).run() : editor.chain().focus().unsetHighlight().run()
                  }
                />

                <Divider />

                <ToolBtn title="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
                  <AlignLeft className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
                  <AlignCenter className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()}>
                  <AlignRight className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Justify" active={editor.isActive({ textAlign: 'justify' })} onClick={() => editor.chain().focus().setTextAlign('justify').run()}>
                  <AlignJustify className="w-4 h-4" />
                </ToolBtn>

                {/* Crisp Lucide ArrowUpDown Line Spacing with active checkmark */}
                <AnchoredPopover
                  title="Line spacing"
                  panelWidth={172}
                  showChevron
                  triggerClassName="h-8 px-1.5 rounded-md text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
                  trigger={<ArrowUpDown className="w-3.5 h-3.5" />}
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {LINE_SPACING_PRESETS.map((ls) => {
                        const selected = Math.abs(parseFloat(activeLineHeight) - parseFloat(ls.value)) < 0.05;
                        return (
                          <button
                            key={ls.value}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              editor.chain().focus().setLineHeight(ls.value).run();
                              close();
                            }}
                            className={`w-full px-2.5 py-1.5 flex items-center justify-between text-left text-[12.5px] rounded-md ${
                              selected
                                ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                                : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                            }`}
                          >
                            <span>{ls.label}</span>
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </AnchoredPopover>

                <Divider />

                <ToolBtn title="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
                  <List className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
                  <ListOrdered className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Checklist" active={editor.isActive('taskList')} onClick={() => editor.chain().focus().toggleTaskList().run()}>
                  <CheckSquare className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn
                  title="Decrease indent"
                  disabled={!editor.can().liftListItem('listItem') && !editor.can().liftListItem('taskItem')}
                  onClick={() => applyIndent(editor, 'out')}
                >
                  <IndentDecrease className="w-4 h-4" />
                </ToolBtn>
                <ToolBtn title="Increase indent" onClick={() => applyIndent(editor, 'in')}>
                  <IndentIncrease className="w-4 h-4" />
                </ToolBtn>

                <Divider />

                <ToolBtn
                  title="Clear formatting (Ctrl+\\)"
                  onClick={() => {
                    clearAllFormatting(editor);
                    onNotify('Formatting cleared');
                  }}
                >
                  <RemoveFormatting className="w-4 h-4" />
                </ToolBtn>
              </>
            )}

            {activeTab === 'insert' && (
              <>
                <TableGridPicker
                  onInsert={(rows, cols, withHeaderRow) => {
                    editor.chain().focus().insertTable({ rows, cols, withHeaderRow }).run();
                  }}
                />
                <ToolBtn title="Insert image" label="Image" onClick={props.onOpenImageModal}>
                  <ImagePlus className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Insert or edit hyperlink (Ctrl+K)" label="Link" active={editor.isActive('link')} onClick={props.onOpenLinkModal}>
                  <Link2 className="w-3.5 h-3.5" />
                </ToolBtn>
                <Divider />
                <ToolBtn title="Insert callout box" label="Callout" active={editor.isActive('callout')} onClick={() => editor.chain().focus().toggleCallout().run()}>
                  <FileText className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Insert quote" label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
                  <Quote className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Insert code block" label="Code" active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
                  <Code2 className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Insert horizontal divider" label="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
                  <Minus className="w-3.5 h-3.5" />
                </ToolBtn>
                <Divider />
                <ToolBtn title="Insert page break" label="Page break" onClick={() => editor.chain().focus().insertPageBreak().run()}>
                  <SeparatorHorizontal className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onOpenSectionModal && (
                  <ToolBtn title="Insert section break (orientation / custom header)" label="Section" onClick={props.onOpenSectionModal}>
                    <Scissors className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                <ToolBtn
                  title="Insert Table of Contents from headings"
                  label="TOC"
                  onClick={() => {
                    if (!insertTableOfContents(editor)) {
                      onNotify('Add headings first to generate a Table of Contents');
                    } else {
                      onNotify('Table of Contents inserted');
                    }
                  }}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onOpenFootnotesModal && (
                  <ToolBtn title="Insert footnote" label="Footnote" onClick={props.onOpenFootnotesModal}>
                    <Hash className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                {props.onOpenCitationsModal && (
                  <ToolBtn title="Citations & bibliography (APA / MLA / Chicago)" label="Cite" onClick={props.onOpenCitationsModal}>
                    <Quote className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                {props.onOpenMathModal && (
                  <ToolBtn title="Insert LaTeX math equation (KaTeX)" label="Math" onClick={props.onOpenMathModal}>
                    <Sigma className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                <ToolBtn title="Insert special character or symbol" label="Symbols" onClick={props.onOpenSymbolsModal}>
                  <Sigma className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Insert current date" label="Date" onClick={() => insertDateStamp(editor, false)}>
                  <Calendar className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onCreateChartFromTable && inTable && (
                  <ToolBtn title="Generate SVG chart from active table" label="Chart" onClick={props.onCreateChartFromTable}>
                    <BarChart3 className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
              </>
            )}

            {activeTab === 'layout' && (
              <>
                <AnchoredPopover
                  title="Paper size"
                  panelWidth={204}
                  showChevron
                  triggerClassName="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
                  trigger={<span>{PAPER_SIZES.find((p) => p.id === props.pageSetup.size)?.label || 'US Letter'}</span>}
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {PAPER_SIZES.map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ size: sz.id, widthIn: sz.widthIn, heightIn: sz.heightIn });
                            close();
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-md flex items-center justify-between text-[12.5px] ${
                            props.pageSetup.size === sz.id
                              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                              : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                          }`}
                        >
                          <span className="font-medium">{sz.label}</span>
                          <span className="text-[11px] font-mono text-[#5c6475] dark:text-[#94a3b8]">{sz.dims}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                <ToolBtn
                  title="Toggle page orientation"
                  label={props.pageSetup.orientation === 'portrait' ? 'Portrait' : 'Landscape'}
                  active={props.pageSetup.orientation === 'landscape'}
                  onClick={() =>
                    props.onUpdatePageSetup({
                      orientation: props.pageSetup.orientation === 'portrait' ? 'landscape' : 'portrait',
                    })
                  }
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </ToolBtn>

                <AnchoredPopover
                  title="Margins"
                  panelWidth={198}
                  showChevron
                  triggerClassName="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
                  trigger={<span>Margins</span>}
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {MARGIN_PRESETS.map((mp) => (
                        <button
                          key={mp.id}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ marginsIn: mp.margins });
                            close();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-md flex items-center justify-between text-[12.5px] text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                        >
                          <span>{mp.label}</span>
                          <span className="text-[11px] font-mono text-[#5c6475] dark:text-[#94a3b8]">{mp.summary}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                <AnchoredPopover
                  title="Columns"
                  panelWidth={150}
                  showChevron
                  triggerClassName="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
                  trigger={
                    <span className="inline-flex items-center gap-1.5">
                      <Columns2 className="w-3.5 h-3.5" />
                      {props.pageSetup.columns} col
                    </span>
                  }
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {([1, 2, 3] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ columns: cols });
                            close();
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-md text-left text-[12.5px] ${
                            props.pageSetup.columns === cols
                              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                              : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                          }`}
                        >
                          {cols === 1 ? 'Single column' : `${cols} columns`}
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                <Divider />

                <AnchoredPopover
                  title="Document themes (non-destructive)"
                  panelWidth={232}
                  showChevron
                  triggerClassName="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
                  trigger={
                    <span className="inline-flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5" />
                      Themes
                    </span>
                  }
                >
                  {(close) => (
                    <div className="space-y-0.5">
                      {THEME_PRESETS.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            props.onApplyTheme(theme.fontFamily, theme.pageBg);
                            close();
                          }}
                          className="w-full px-2.5 py-2 rounded-md text-left hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                        >
                          <div className="text-[12.5px] font-medium text-[#141821] dark:text-[#e8ecf4]" style={{ fontFamily: theme.fontFamily }}>
                            {theme.label}
                          </div>
                          <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">{theme.description}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                <ToolBtn title="Edit header and footer" label="Header / Footer" onClick={props.onOpenHeaderFooterModal}>
                  <FileText className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Configure watermark" label="Watermark" active={props.pageSetup.watermark.enabled} onClick={props.onOpenPageSetupModal}>
                  <Stamp className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Full page setup" label="Page setup" onClick={props.onOpenPageSetupModal}>
                  <Settings2 className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onToggleLineNumbers && (
                  <ToolBtn
                    title="Toggle paragraph line numbers"
                    label="Line nos."
                    active={Boolean(props.showLineNumbers)}
                    onClick={props.onToggleLineNumbers}
                  >
                    <Hash className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                {props.onOpenTypographyModal && (
                  <ToolBtn title="Typography depth & global styles" label="Typography" onClick={props.onOpenTypographyModal}>
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
              </>
            )}

            {activeTab === 'review' && (
              <>
                <ToolBtn
                  title="Toggle browser spell check"
                  label={props.spellCheckEnabled ? 'Spell check: On' : 'Spell check: Off'}
                  active={props.spellCheckEnabled}
                  onClick={props.onToggleSpellCheck}
                >
                  <SpellCheck className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Open proofreading scanner" label="Proofread" onClick={props.onOpenProofread}>
                  <Check className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Manage custom dictionary" label="Dictionary" onClick={props.onOpenDictionary}>
                  <BookOpen className="w-3.5 h-3.5" />
                </ToolBtn>
                <Divider />
                <ToolBtn title="Find and replace (Ctrl+F)" label="Find & Replace" onClick={props.onOpenFind}>
                  <Search className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Add comment on selection" label="Comment" onClick={props.onAddComment}>
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Readability and statistics" label="Word count" onClick={props.onOpenStatsModal}>
                  <BarChart3 className="w-3.5 h-3.5" />
                </ToolBtn>
                <Divider />
                <ToolBtn
                  title="Auto-convert straight quotes, --, ..., (c), (tm)"
                  label={props.smartTypography ? 'Smart typography: On' : 'Smart typography: Off'}
                  active={props.smartTypography}
                  onClick={props.onToggleSmartTypography}
                >
                  <CaseSensitive className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onToggleTrackChanges && (
                  <>
                    <Divider />
                    <ToolBtn
                      title="Toggle suggesting / track changes mode"
                      label={props.trackChanges ? 'Suggesting: On' : 'Suggesting'}
                      active={Boolean(props.trackChanges)}
                      onClick={props.onToggleTrackChanges}
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                    </ToolBtn>
                    {props.trackChanges && props.onAcceptAllChanges && (
                      <ToolBtn title="Accept all tracked changes" label="Accept all" onClick={props.onAcceptAllChanges}>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      </ToolBtn>
                    )}
                    {props.trackChanges && props.onRejectAllChanges && (
                      <ToolBtn title="Reject all tracked changes" label="Reject all" onClick={props.onRejectAllChanges}>
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                      </ToolBtn>
                    )}
                  </>
                )}
                {props.onOpenCompareModal && (
                  <ToolBtn title="Compare documents or snapshots" label="Compare" onClick={props.onOpenCompareModal}>
                    <GitCompare className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                {props.onOpenPalette && (
                  <ToolBtn title="Command palette (Ctrl+Shift+P)" label="Commands" onClick={props.onOpenPalette}>
                    <Command className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
              </>
            )}

            {activeTab === 'view' && (
              <>
                <ToolBtn title="Paginated print layout" label="Print layout" active={props.viewMode === 'page'} onClick={() => props.onViewModeChange('page')}>
                  <FileText className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Continuous web layout" label="Web view" active={props.viewMode === 'web'} onClick={() => props.onViewModeChange('web')}>
                  <Columns2 className="w-3.5 h-3.5" />
                </ToolBtn>
                <Divider />
                <ToolBtn title="Toggle horizontal ruler" label="Ruler" active={props.showRuler} onClick={props.onToggleRuler}>
                  <Ruler className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Toggle paragraph formatting marks" label="Formatting marks" active={props.showFormattingMarks} onClick={props.onToggleFormattingMarks}>
                  <Pilcrow className="w-3.5 h-3.5" />
                </ToolBtn>
                <ToolBtn title="Show document outline" label="Outline" onClick={props.onOpenOutline}>
                  <PanelLeft className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onToggleThumbnails && (
                  <ToolBtn
                    title="Toggle visual page thumbnails pane"
                    label="Thumbnails"
                    active={Boolean(props.showThumbnails)}
                    onClick={props.onToggleThumbnails}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                <Divider />
                <ToolBtn title="Enter distraction-free focus mode" label="Focus mode" onClick={props.onEnterFocusMode}>
                  <Maximize2 className="w-3.5 h-3.5" />
                </ToolBtn>
                {props.onOpenBackupModal && (
                  <ToolBtn title="Offline backup bundle (.folio.json)" label="Backup" onClick={props.onOpenBackupModal}>
                    <HardDriveDownload className="w-3.5 h-3.5" />
                  </ToolBtn>
                )}
                <ToolBtn title="Keyboard shortcuts (Ctrl+/)" label="Shortcuts" onClick={props.onOpenShortcutsModal}>
                  <Keyboard className="w-3.5 h-3.5" />
                </ToolBtn>
              </>
            )}
          </div>
        </div>
      )}

      {/* Contextual Table Toolbar — crisp lucide-react icons */}
      {inTable && (
        <div
          role="toolbar"
          aria-label="Table editing tools"
          className="flex items-center justify-center gap-1 px-3 h-9 bg-[#eff4ff] dark:bg-[#172133] border-t border-[#dbeafe] dark:border-[#24344d] overflow-x-auto no-scrollbar"
        >
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().addRowBefore().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <ArrowUpToLine className="w-3 h-3" /> Row above
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().addRowAfter().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <ArrowDownToLine className="w-3 h-3" /> Row below
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().deleteRow().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <Minus className="w-3 h-3" /> Row
          </button>
          <Divider />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().addColumnBefore().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <ArrowLeftToLine className="w-3 h-3" /> Col left
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().addColumnAfter().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <ArrowRightToLine className="w-3 h-3" /> Col right
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().deleteColumn().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <Minus className="w-3 h-3" /> Col
          </button>
          <Divider />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().mergeCells().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <Merge className="w-3 h-3" /> Merge
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().splitCell().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <Split className="w-3 h-3" /> Split
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().toggleHeaderRow().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <TableProperties className="w-3 h-3" /> Header
          </button>
          <AnchoredPopover
            title="Cell shading"
            panelWidth={188}
            triggerClassName="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47]"
            trigger={
              <span className="inline-flex items-center gap-1">
                <PaintBucket className="w-3 h-3" /> Fill
              </span>
            }
          >
            {(close) => (
              <div className="grid grid-cols-5 gap-1.5 p-1">
                {CELL_SHADING_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Fill cell ${hex}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      editor.chain().focus().setCellAttribute('backgroundColor', hex).run();
                      close();
                    }}
                    style={{ backgroundColor: hex }}
                    className="h-6 rounded border border-black/15"
                  />
                ))}
              </div>
            )}
          </AnchoredPopover>
          <AnchoredPopover
            title="Table borders"
            panelWidth={140}
            triggerClassName="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47]"
            trigger={<span>Borders</span>}
          >
            {(close) => (
              <div className="space-y-0.5">
                {(['solid', 'dashed', 'dotted', 'none'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      applyTableBorders(editor, style);
                      onNotify(`Applied ${style} borders`);
                      close();
                    }}
                    className="w-full px-2 py-1 text-left text-[12px] capitalize rounded hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] text-[#141821] dark:text-[#e8ecf4]"
                  >
                    {style}
                  </button>
                ))}
              </div>
            )}
          </AnchoredPopover>
          <AnchoredPopover
            title="Vertical cell alignment"
            panelWidth={124}
            triggerClassName="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47]"
            trigger={<span>V-align</span>}
          >
            {(close) => (
              <div className="space-y-0.5">
                {(['top', 'middle', 'bottom'] as const).map((va) => (
                  <button
                    key={va}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setCellVerticalAlign(editor, va);
                      close();
                    }}
                    className="w-full px-2 py-1 text-left text-[12px] capitalize rounded hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] text-[#141821] dark:text-[#e8ecf4]"
                  >
                    {va}
                  </button>
                ))}
              </div>
            )}
          </AnchoredPopover>
          <button
            type="button"
            title="Sort column A to Z"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (sortTableByActiveColumn(editor, 'asc', false)) onNotify('Sorted A → Z');
            }}
            className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] whitespace-nowrap"
          >
            A→Z
          </button>
          <button
            type="button"
            title="Sort column Z to A"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (sortTableByActiveColumn(editor, 'desc', false)) onNotify('Sorted Z → A');
            }}
            className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] whitespace-nowrap"
          >
            Z→A
          </button>
          <button
            type="button"
            title="Sort column numerically"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (sortTableByActiveColumn(editor, 'asc', true)) onNotify('Sorted 1 → 9');
            }}
            className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] whitespace-nowrap"
          >
            1→9
          </button>
          <button
            type="button"
            title="Distribute columns evenly"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (distributeColumnsEvenly(editor)) onNotify('Distributed columns evenly');
            }}
            className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] whitespace-nowrap"
          >
            Even cols
          </button>
          <button
            type="button"
            title="Apply banded rows shading"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (applyBandedRows(editor)) onNotify('Applied banded rows');
            }}
            className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] whitespace-nowrap"
          >
            Banded
          </button>
          {props.onCreateChartFromTable && (
            <button
              type="button"
              title="Create SVG chart from table data"
              onMouseDown={(e) => e.preventDefault()}
              onClick={props.onCreateChartFromTable}
              className="h-6 px-2 rounded text-[11.5px] font-medium text-[#1e3a8a] dark:text-[#93c5fd] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <BarChart3 className="w-3 h-3" /> Chart
            </button>
          )}
          <Divider />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().deleteTable().run()} className="h-6 px-2 rounded text-[11.5px] font-medium text-[#dc2626] dark:text-[#f87171] hover:bg-white/80 dark:hover:bg-[#1f2e47] inline-flex items-center gap-1 whitespace-nowrap">
            <Trash2 className="w-3 h-3" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
