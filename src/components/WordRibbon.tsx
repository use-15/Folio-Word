import { useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  BarChart3,
  Bold,
  BookMarked,
  BookOpen,
  CaseSensitive,
  CheckCheck,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clipboard,
  Columns3,
  Copy,
  Eraser,
  Eye,
  FileCode2,
  FileDown,
  FileInput,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Globe,
  Highlighter,
  Image as ImageIcon,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Keyboard,
  Languages,
  Layers,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  ListTree,
  Lock,
  Mail,
  Maximize2,
  Merge,
  MessageSquarePlus,
  Minus,
  MousePointer2,
  MoveHorizontal,
  MoveVertical,
  Paintbrush,
  PenTool,
  Pencil,
  Pilcrow,
  Play,
  Plus,
  Quote,
  RemoveFormatting,
  Replace,
  RotateCcw,
  Ruler,
  Scissors,
  Search,
  SeparatorHorizontal,
  Shapes,
  Sigma,
  Sparkles,
  SpellCheck,
  Split,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Table as TableIcon,
  Trash2,
  Type,
  Underline,
  Users,
  Volume2,
  XCircle,
  ZoomIn,
  HelpCircle,
  Info,
  BookA,
  Palette,
  Stamp,
  Frame,
} from 'lucide-react';
import {
  CELL_SHADING_SWATCHES,
  FONT_SIZE_PRESETS,
  HIGHLIGHT_COLOR_SWATCHES,
  LINE_SPACING_PRESETS,
  MARGIN_PRESETS,
  PAGE_BG_SWATCHES,
  PAPER_SIZES,
  TEXT_COLOR_SWATCHES,
  THEME_PRESETS,
  type DocViewMode,
  type FormatPainterState,
  type MarkupMode,
  type PageSetup,
  type RibbonTab,
} from '../types/editor';
import { FONT_CATALOG, FONT_CATEGORIES } from '../lib/fonts';
import {
  applyIndent,
  clearAllFormatting,
  copySelectionText,
  getActiveFontLabel,
  getActiveFontSize,
  insertDateStamp,
  insertTableOfContents,
  pastePlainText,
  stepFontSize,
  transformSelectionCase,
} from '../lib/editorActions';
import {
  applyBandedRows,
  applyTableBorders,
  distributeColumnsEvenly,
  setCellVerticalAlign,
  sortTableByActiveColumn,
} from '../lib/tableActions';
import { AnchoredPopover } from './Dropdown';
import type { DrawTool } from './DrawCanvasOverlay';

interface WordRibbonProps {
  editor: Editor;
  activeTab: RibbonTab;
  onTabChange: (tab: RibbonTab) => void;
  ribbonCollapsed: boolean;
  onToggleRibbonCollapsed: () => void;
  onOpenBackstage: () => void;
  recentFonts: string[];
  onSelectFont: (label: string, value: string) => void;
  formatPainter: FormatPainterState | null;
  onToggleFormatPainter: () => void;
  pageSetup: PageSetup;
  onUpdatePageSetup: (patch: Partial<PageSetup>) => void;
  docViewMode: DocViewMode;
  onDocViewModeChange: (mode: DocViewMode) => void;
  pageMovement: 'vertical' | 'sideToSide';
  onPageMovementChange: (m: 'vertical' | 'sideToSide') => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  showGridlines: boolean;
  onToggleGridlines: () => void;
  showFormattingMarks: boolean;
  onToggleFormattingMarks: () => void;
  showThumbnails: boolean;
  onToggleThumbnails: () => void;
  showLineNumbers: boolean;
  onToggleLineNumbers: () => void;
  spellCheckEnabled: boolean;
  onToggleSpellCheck: () => void;
  trackChanges: boolean;
  onToggleTrackChanges: () => void;
  markupMode: MarkupMode;
  onMarkupModeChange: (m: MarkupMode) => void;
  restrictEditing: boolean;
  onOpenRestrictModal: () => void;
  onAcceptAllChanges: () => void;
  onRejectAllChanges: () => void;
  // Draw overlay state
  drawActive: boolean;
  drawTool: DrawTool;
  drawColor: string;
  drawWidth: number;
  drawRulerOn: boolean;
  onDrawToolChange: (t: DrawTool) => void;
  onDrawColorChange: (c: string) => void;
  onDrawWidthChange: (w: number) => void;
  onToggleDrawRuler: () => void;
  onDrawInkToShape: () => void;
  onDrawReplay: () => void;
  onDrawClear: () => void;
  // Panels & modals
  onOpenFind: () => void;
  onOpenGoTo: () => void;
  onOpenLinkModal: () => void;
  onOpenImageModal: () => void;
  onOpenSymbolsModal: () => void;
  onOpenPageSetupModal: () => void;
  onOpenHeaderFooterModal: () => void;
  onOpenStatsModal: () => void;
  onOpenShortcutsModal: () => void;
  onOpenTypographyModal: () => void;
  onOpenFootnotesModal: () => void;
  onOpenMathModal: () => void;
  onOpenCitationsModal: () => void;
  onOpenSectionModal: () => void;
  onOpenCompareModal: () => void;
  onOpenMailMergeModal: () => void;
  onOpenMacrosModal: () => void;
  onOpenAboutModal: () => void;
  onOpenOutline: () => void;
  onOpenProofread: () => void;
  onOpenDictionary: () => void;
  onOpenThesaurus: () => void;
  onOpenComments: () => void;
  onOpenProperties: () => void;
  onOpenHelpPane: () => void;
  onOpenPalette: () => void;
  onEnterFocusMode: () => void;
  onCreateChartFromTable: () => void;
  onZoomChange: (zoom: number) => void;
  zoom: number;
  isSpeaking: boolean;
  onToggleReadAloud: () => void;
  onApplyTheme: (fontFamily: string, pageBg: string, headingColor?: string) => void;
  onInsertMergeField: (field: string) => void;
  headerFooterActive?: boolean;
  onNotify: (msg: string, tone?: 'default' | 'error') => void;
}

const CORE_TABS: Array<{ id: RibbonTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'insert', label: 'Insert' },
  { id: 'draw', label: 'Draw' },
  { id: 'design', label: 'Design' },
  { id: 'layout', label: 'Layout' },
  { id: 'references', label: 'References' },
  { id: 'mailings', label: 'Mailings' },
  { id: 'review', label: 'Review' },
  { id: 'view', label: 'View' },
  { id: 'help', label: 'Help' },
];

function BigBtn({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
  title,
  accent,
}: {
  icon: typeof Bold;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title?: string;
  accent?: 'red' | 'blue' | 'yellow';
}) {
  const activeCls =
    accent === 'blue'
      ? 'bg-[#EAF3FC] text-[#1565C0] border-[#1565C0]/30'
      : accent === 'yellow'
        ? 'bg-[#FFF4CC] text-[#252525] border-[#FFC107]'
        : 'bg-[#FBEAEA] text-[#8B0000] border-[#8B0000]/30';
  return (
    <button
      type="button"
      title={title || label}
      disabled={disabled}
      onClick={onClick}
      className={`h-[60px] min-w-[46px] px-2 rounded border flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium leading-tight whitespace-nowrap shrink-0 transition-colors disabled:opacity-35 ${
        active
          ? activeCls
          : 'border-transparent text-[#252525] dark:text-[#ECEEF2] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}

function SmallBtn({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
  title,
}: {
  icon: typeof Bold;
  label?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title || label}
      aria-label={title || label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`h-6 ${label ? 'px-1.5 gap-1' : 'w-6 justify-center'} rounded inline-flex items-center text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors disabled:opacity-35 ${
        active
          ? 'bg-[#FBEAEA] dark:bg-[#4A1C1C] text-[#8B0000] dark:text-[#FCA5A5] border-[#8B0000]/30'
          : 'border-transparent text-[#252525] dark:text-[#ECEEF2] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {label && <span>{label}</span>}
    </button>
  );
}

function RibbonGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="ribbon-group">
      <div className="flex items-center gap-1 flex-1">{children}</div>
      <div className="ribbon-group-label">{label}</div>
    </div>
  );
}

export function WordRibbon(props: WordRibbonProps) {
  const { editor, activeTab, onTabChange, ribbonCollapsed, pageSetup } = props;
  const [fontFilter, setFontFilter] = useState('');
  const [fontCat, setFontCat] = useState<string>('All');
  const [gridHover, setGridHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });

  const inTable = editor.isActive('table');
  const onImage = editor.isActive('image');
  const onChart = editor.isActive('chartBlock');
  const onMath = editor.isActive('mathBlock');

  const contextualTabs: Array<{ id: RibbonTab; label: string; group: string }> = [
    ...(inTable
      ? [
          { id: 'tableDesign' as RibbonTab, label: 'Table Design', group: 'Table Tools' },
          { id: 'tableLayout' as RibbonTab, label: 'Table Layout', group: 'Table Tools' },
        ]
      : []),
    ...(onImage ? [{ id: 'pictureFormat' as RibbonTab, label: 'Picture Format', group: 'Picture Tools' }] : []),
    ...(onChart ? [{ id: 'chartDesign' as RibbonTab, label: 'Chart Design', group: 'Chart Tools' }] : []),
    ...(onMath ? [{ id: 'equation' as RibbonTab, label: 'Equation', group: 'Equation Tools' }] : []),
    ...(props.headerFooterActive
      ? [{ id: 'headerFooter' as RibbonTab, label: 'Header & Footer', group: 'Header Tools' }]
      : []),
  ];

  const activeFont = getActiveFontLabel(editor);
  const activeSize = getActiveFontSize(editor);
  const activeColor = (editor.getAttributes('textStyle').color as string) || '#252525';
  const activeHighlight = (editor.getAttributes('highlight').color as string) || '#FEF08A';

  const filteredFonts = FONT_CATALOG.filter((f) => {
    const matchCat = fontCat === 'All' || f.category === fontCat;
    const matchText = !fontFilter || f.label.toLowerCase().includes(fontFilter.toLowerCase());
    return matchCat && matchText;
  });

  const handleTabClick = (id: RibbonTab) => {
    onTabChange(id);
    if (ribbonCollapsed) props.onToggleRibbonCollapsed();
  };

  return (
    <div className="no-print hidden md:flex flex-col bg-white dark:bg-[#1A1D24] border-b border-[#D9DDE3] dark:border-[#2A2F3A] shrink-0 select-none z-20">
      {/* C. RIBBON TAB NAVIGATION — crisp white strip with #8B0000 File pill & underlined active tab */}
      <div className="h-9 px-3 bg-white dark:bg-[#1A1D24] border-b border-[#D9DDE3] dark:border-[#2A2F3A] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 h-full">
          {/* File Tab */}
          <button
            type="button"
            onClick={props.onOpenBackstage}
            className="h-[26px] px-3 mr-1 my-1 rounded-[4px] bg-[#8B0000] hover:bg-[#A61919] text-white text-[12px] font-medium whitespace-nowrap transition-colors shrink-0"
          >
            File
          </button>

          {CORE_TABS.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleTabClick(t.id)}
                className={`h-full px-3 text-[12px] whitespace-nowrap transition-colors relative shrink-0 ${
                  isActive
                    ? 'text-[#8B0000] dark:text-[#FCA5A5] font-semibold bg-[#FBEAEA]/40 dark:bg-[#4A1C1C]/40 border-b-2 border-[#8B0000]'
                    : 'text-[#666666] dark:text-[#9AA3B2] hover:text-[#252525] dark:hover:text-[#ECEEF2] hover:bg-[#F8F9FA] dark:hover:bg-[#232732] font-medium border-b-2 border-transparent'
                }`}
              >
                {t.label}
              </button>
            );
          })}

          {contextualTabs.length > 0 && (
            <div className="flex items-center gap-1 ml-2 pl-2 border-l border-[#D9DDE3] dark:border-[#2A2F3A] h-full">
              {contextualTabs.map((t) => {
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleTabClick(t.id)}
                    className={`h-full px-2.5 text-[11.5px] whitespace-nowrap transition-colors border-b-2 shrink-0 ${
                      isActive
                        ? 'bg-[#EAF3FC] dark:bg-[#162235] border-b-[#1565C0] text-[#1565C0] dark:text-[#60A5FA] font-semibold'
                        : 'bg-[#EAF3FC]/55 dark:bg-[#162235]/60 border-b-[#1565C0]/40 text-[#0D3B66] dark:text-[#93C5FD] font-medium hover:bg-[#EAF3FC]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          title={ribbonCollapsed ? 'Expand ribbon' : 'Collapse ribbon'}
          aria-label={ribbonCollapsed ? 'Expand ribbon' : 'Collapse ribbon'}
          onClick={props.onToggleRibbonCollapsed}
          className="h-6 w-6 mb-1 rounded inline-flex items-center justify-center text-[#666666] hover:bg-[#E8EAED] dark:hover:bg-[#262B36] shrink-0"
        >
          {ribbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* D. RIBBON COMMAND PANE */}
      {!ribbonCollapsed && (
        <div className="h-[88px] px-2 py-1 flex items-stretch overflow-x-auto no-scrollbar bg-white dark:bg-[#1A1D24]">
          {/* ===== HOME TAB ===== */}
          {activeTab === 'home' && (
            <>
              <RibbonGroup label="Clipboard">
                <BigBtn
                  icon={Clipboard}
                  label="Paste"
                  onClick={() => pastePlainText(editor, (m) => props.onNotify(m, 'error'))}
                  title="Paste plain text (Ctrl+Shift+V)"
                />
                <div className="flex flex-col gap-0.5">
                  <SmallBtn
                    icon={Scissors}
                    label="Cut"
                    onClick={() => copySelectionText(editor, true, props.onNotify, (m) => props.onNotify(m, 'error'))}
                  />
                  <SmallBtn
                    icon={Copy}
                    label="Copy"
                    onClick={() => copySelectionText(editor, false, props.onNotify, (m) => props.onNotify(m, 'error'))}
                  />
                  <SmallBtn
                    icon={Paintbrush}
                    label="Painter"
                    active={Boolean(props.formatPainter?.active)}
                    onClick={props.onToggleFormatPainter}
                  />
                </div>
              </RibbonGroup>

              <RibbonGroup label="Font">
                <div className="flex flex-col gap-1 justify-center">
                  {/* Top row: Font Family + Size + Grow/Shrink + Case + Clear */}
                  <div className="flex items-center gap-1">
                    <AnchoredPopover
                      title="Font family"
                      align="left"
                      panelWidth={260}
                      showChevron
                      triggerClassName="h-6 px-2 w-[132px] justify-between rounded border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#14161A] text-[11.5px] font-medium truncate"
                      trigger={<span className="truncate">{activeFont}</span>}
                    >
                      {(close) => (
                        <div className="space-y-1.5 text-[#252525] dark:text-[#ECEEF2]">
                          <input
                            type="text"
                            value={fontFilter}
                            onChange={(e) => setFontFilter(e.target.value)}
                            placeholder="Search fonts…"
                            className="w-full h-7 px-2 text-[12px] rounded border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A]"
                          />
                          <div className="flex flex-wrap gap-1">
                            {['All', ...FONT_CATEGORIES].map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setFontCat(cat)}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                  fontCat === cat ? 'bg-[#8B0000] text-white' : 'bg-[#F3F4F6] dark:bg-[#262B36]'
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                          <div className="max-h-52 overflow-y-auto space-y-0.5">
                            {props.recentFonts.length > 0 && !fontFilter && fontCat === 'All' && (
                              <div className="pb-1 mb-1 border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
                                <div className="px-2 text-[10px] uppercase tracking-wider text-[#666666]">Recent</div>
                                {props.recentFonts.map((rf) => {
                                  const item = FONT_CATALOG.find((c) => c.label === rf);
                                  if (!item) return null;
                                  return (
                                    <button
                                      key={`r-${rf}`}
                                      type="button"
                                      style={{ fontFamily: item.value }}
                                      onClick={() => {
                                        props.onSelectFont(item.label, item.value);
                                        close();
                                      }}
                                      className="w-full px-2 py-1 text-left text-[12.5px] rounded hover:bg-[#FBEAEA] hover:text-[#8B0000]"
                                    >
                                      {item.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            {filteredFonts.map((f) => (
                              <button
                                key={f.label}
                                type="button"
                                style={{ fontFamily: f.value }}
                                onClick={() => {
                                  props.onSelectFont(f.label, f.value);
                                  close();
                                }}
                                className="w-full px-2 py-1 text-left text-[12.5px] rounded hover:bg-[#FBEAEA] hover:text-[#8B0000] flex items-center justify-between"
                              >
                                <span>{f.label}</span>
                                <span className="text-[10px] font-sans text-[#666666]">{f.category}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </AnchoredPopover>

                    <AnchoredPopover
                      title="Font size"
                      align="left"
                      panelWidth={84}
                      showChevron
                      triggerClassName="h-6 px-1.5 w-12 justify-between rounded border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#14161A] font-mono tabular-nums text-[11.5px]"
                      trigger={<span>{activeSize}</span>}
                    >
                      {(close) => (
                        <div className="max-h-48 overflow-y-auto space-y-0.5 text-[#252525] dark:text-[#ECEEF2]">
                          {FONT_SIZE_PRESETS.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => {
                                editor.chain().focus().setFontSize(`${sz}pt`).run();
                                close();
                              }}
                              className="w-full px-2 py-1 text-left text-[12px] font-mono hover:bg-[#FBEAEA] rounded"
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      )}
                    </AnchoredPopover>

                    <SmallBtn icon={Plus} title="Increase Font Size" onClick={() => stepFontSize(editor, 1)} />
                    <SmallBtn icon={Minus} title="Decrease Font Size" onClick={() => stepFontSize(editor, -1)} />

                    <AnchoredPopover
                      title="Change Case"
                      align="left"
                      panelWidth={140}
                      triggerClassName="h-6 w-6 justify-center rounded hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]"
                      trigger={<CaseSensitive className="w-3.5 h-3.5" />}
                    >
                      {(close) => (
                        <div className="space-y-0.5 text-[12px] text-[#252525] dark:text-[#ECEEF2]">
                          {(['sentence', 'lower', 'upper', 'title'] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => {
                                transformSelectionCase(editor, mode);
                                close();
                              }}
                              className="w-full px-2 py-1 text-left rounded hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] capitalize"
                            >
                              {mode} case
                            </button>
                          ))}
                        </div>
                      )}
                    </AnchoredPopover>

                    <SmallBtn
                      icon={RemoveFormatting}
                      title="Clear All Formatting"
                      onClick={() => {
                        clearAllFormatting(editor);
                        props.onNotify('Formatting cleared');
                      }}
                    />
                  </div>

                  {/* Bottom row: B I U S Sub Sup Highlight Color Effects */}
                  <div className="flex items-center gap-0.5">
                    <SmallBtn icon={Bold} active={editor.isActive('bold')} title="Bold (Ctrl+B)" onClick={() => editor.chain().focus().toggleBold().run()} />
                    <SmallBtn icon={Italic} active={editor.isActive('italic')} title="Italic (Ctrl+I)" onClick={() => editor.chain().focus().toggleItalic().run()} />
                    <SmallBtn icon={Underline} active={editor.isActive('underline')} title="Underline (Ctrl+U)" onClick={() => editor.chain().focus().toggleUnderline().run()} />
                    <SmallBtn icon={Strikethrough} active={editor.isActive('strike')} title="Strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()} />
                    <SmallBtn icon={SubscriptIcon} active={editor.isActive('subscript')} title="Subscript" onClick={() => editor.chain().focus().toggleSubscript().run()} />
                    <SmallBtn icon={SuperscriptIcon} active={editor.isActive('superscript')} title="Superscript" onClick={() => editor.chain().focus().toggleSuperscript().run()} />

                    <span className="w-px h-4 bg-[#D9DDE3] dark:bg-[#2A2F3A] mx-0.5" />

                    <AnchoredPopover
                      title="Text Highlight Color"
                      align="left"
                      panelWidth={190}
                      triggerClassName="h-6 px-1 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]"
                      trigger={
                        <span className="flex flex-col items-center">
                          <Highlighter className="w-3.5 h-3.5" />
                          <span className="w-3.5 h-[2.5px] rounded-sm" style={{ backgroundColor: activeHighlight }} />
                        </span>
                      }
                    >
                      {(close) => (
                        <div className="space-y-2 p-1">
                          <div className="grid grid-cols-5 gap-1">
                            {HIGHLIGHT_COLOR_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                style={{ backgroundColor: hex }}
                                onClick={() => {
                                  editor.chain().focus().toggleHighlight({ color: hex }).run();
                                  close();
                                }}
                                className="w-7 h-5 rounded border border-black/15"
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              editor.chain().focus().unsetHighlight().run();
                              close();
                            }}
                            className="w-full py-1 text-[11px] rounded border border-[#D9DDE3] hover:bg-[#F3F4F6]"
                          >
                            No Highlight
                          </button>
                        </div>
                      )}
                    </AnchoredPopover>

                    <AnchoredPopover
                      title="Font Color"
                      align="left"
                      panelWidth={190}
                      triggerClassName="h-6 px-1 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]"
                      trigger={
                        <span className="flex flex-col items-center">
                          <span className="text-[12px] font-bold leading-none">A</span>
                          <span className="w-3.5 h-[2.5px] rounded-sm" style={{ backgroundColor: activeColor }} />
                        </span>
                      }
                    >
                      {(close) => (
                        <div className="space-y-2 p-1">
                          <div className="grid grid-cols-5 gap-1">
                            {TEXT_COLOR_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                style={{ backgroundColor: hex }}
                                onClick={() => {
                                  editor.chain().focus().setColor(hex).run();
                                  close();
                                }}
                                className="w-7 h-5 rounded border border-black/15"
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              editor.chain().focus().unsetColor().run();
                              close();
                            }}
                            className="w-full py-1 text-[11px] rounded border border-[#D9DDE3] hover:bg-[#F3F4F6]"
                          >
                            Automatic
                          </button>
                        </div>
                      )}
                    </AnchoredPopover>

                    <SmallBtn icon={Sparkles} title="Typography & Text Effects" onClick={props.onOpenTypographyModal} />
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Paragraph">
                <div className="flex flex-col gap-1 justify-center">
                  <div className="flex items-center gap-0.5">
                    <SmallBtn icon={List} active={editor.isActive('bulletList')} title="Bullets" onClick={() => editor.chain().focus().toggleBulletList().run()} />
                    <SmallBtn icon={ListOrdered} active={editor.isActive('orderedList')} title="Numbering" onClick={() => editor.chain().focus().toggleOrderedList().run()} />
                    <SmallBtn icon={CheckSquare} active={editor.isActive('taskList')} title="Checklist" onClick={() => editor.chain().focus().toggleTaskList().run()} />
                    <span className="w-px h-4 bg-[#D9DDE3] dark:bg-[#2A2F3A] mx-0.5" />
                    <SmallBtn icon={IndentDecrease} title="Decrease Indent" onClick={() => applyIndent(editor, 'out')} />
                    <SmallBtn icon={IndentIncrease} title="Increase Indent" onClick={() => applyIndent(editor, 'in')} />
                    <span className="w-px h-4 bg-[#D9DDE3] dark:bg-[#2A2F3A] mx-0.5" />
                    <SmallBtn icon={Pilcrow} active={props.showFormattingMarks} title="Show/Hide ¶ Marks" onClick={props.onToggleFormattingMarks} />
                  </div>
                  <div className="flex items-center gap-0.5">
                    <SmallBtn icon={AlignLeft} active={editor.isActive({ textAlign: 'left' })} title="Align Left" onClick={() => editor.chain().focus().setTextAlign('left').run()} />
                    <SmallBtn icon={AlignCenter} active={editor.isActive({ textAlign: 'center' })} title="Center" onClick={() => editor.chain().focus().setTextAlign('center').run()} />
                    <SmallBtn icon={AlignRight} active={editor.isActive({ textAlign: 'right' })} title="Align Right" onClick={() => editor.chain().focus().setTextAlign('right').run()} />
                    <SmallBtn icon={AlignJustify} active={editor.isActive({ textAlign: 'justify' })} title="Justify" onClick={() => editor.chain().focus().setTextAlign('justify').run()} />
                    <span className="w-px h-4 bg-[#D9DDE3] dark:bg-[#2A2F3A] mx-0.5" />
                    <AnchoredPopover
                      title="Line and Paragraph Spacing"
                      align="left"
                      panelWidth={150}
                      showChevron
                      triggerClassName="h-6 px-1.5 rounded text-[11px] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]"
                      trigger={<MoveVertical className="w-3.5 h-3.5" />}
                    >
                      {(close) => (
                        <div className="space-y-0.5 text-[12px] text-[#252525] dark:text-[#ECEEF2]">
                          {LINE_SPACING_PRESETS.map((p) => (
                            <button
                              key={p.value}
                              type="button"
                              onClick={() => {
                                editor.chain().focus().setLineHeight(p.value).run();
                                close();
                              }}
                              className="w-full px-2 py-1 text-left rounded hover:bg-[#FBEAEA] hover:text-[#8B0000]"
                            >
                              {p.label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              props.onOpenTypographyModal();
                              close();
                            }}
                            className="w-full px-2 py-1 text-left rounded border-t border-[#D9DDE3] mt-1 pt-1.5 text-[#1565C0] font-medium"
                          >
                            Spacing Options…
                          </button>
                        </div>
                      )}
                    </AnchoredPopover>
                    <SmallBtn icon={Quote} active={editor.isActive('blockquote')} title="Borders & Quote" onClick={() => editor.chain().focus().toggleBlockquote().run()} />
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Styles">
                <div className="flex items-center gap-1">
                  {[
                    { id: 'normal', label: 'Normal', cls: 'text-[11px] font-normal text-[#252525]', active: editor.isActive('paragraph') && !editor.isActive('callout'), run: () => editor.chain().focus().setParagraph().setLineHeight('1.5').run() },
                    { id: 'noSpace', label: 'No Spacing', cls: 'text-[10.5px] font-normal text-[#666666]', active: false, run: () => editor.chain().focus().setParagraph().setLineHeight('1.05').run() },
                    { id: 'h1', label: 'Heading 1', cls: 'text-[13px] font-bold text-[#8B0000]', active: editor.isActive('heading', { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
                    { id: 'h2', label: 'Heading 2', cls: 'text-[12px] font-semibold text-[#1565C0]', active: editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
                    { id: 'h3', label: 'Heading 3', cls: 'text-[11.5px] font-semibold text-[#252525]', active: editor.isActive('heading', { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
                    { id: 'title', label: 'Title', cls: 'text-[13.5px] font-bold tracking-tight text-[#650000]', active: false, run: () => editor.chain().focus().setHeading({ level: 1 }).setFontSize('26pt').run() },
                    { id: 'subtitle', label: 'Subtitle', cls: 'text-[11px] italic text-[#1565C0]', active: false, run: () => editor.chain().focus().setParagraph().setColor('#1565C0').setFontSize('13pt').run() },
                    { id: 'quote', label: 'Quote', cls: 'text-[11px] italic text-[#666666]', active: editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
                    { id: 'callout', label: 'Intense', cls: 'text-[10.5px] font-semibold text-[#8B0000]', active: editor.isActive('callout'), run: () => editor.chain().focus().toggleCallout().run() },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={st.run}
                      className={`h-[52px] min-w-[54px] px-1.5 rounded border flex flex-col items-center justify-center gap-0.5 transition-colors ${
                        st.active
                          ? 'bg-[#FBEAEA] border-[#8B0000] shadow-xs'
                          : 'bg-[#F8F9FB] dark:bg-[#14161A] border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0]'
                      }`}
                    >
                      <span className={`${st.cls} dark:text-[#ECEEF2] leading-none`}>AaBb</span>
                      <span className="text-[9.5px] text-[#666666] dark:text-[#9AA3B2] whitespace-nowrap">{st.label}</span>
                    </button>
                  ))}
                  <div className="flex flex-col gap-0.5 ml-0.5">
                    <SmallBtn icon={Plus} title="Manage / Create Styles" onClick={props.onOpenTypographyModal} />
                    <SmallBtn icon={Palette} title="Apply Theme Styles" onClick={() => onTabChange('design')} />
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Editing">
                <div className="flex flex-col gap-0.5">
                  <SmallBtn icon={Search} label="Find" onClick={props.onOpenFind} />
                  <SmallBtn icon={Replace} label="Replace" onClick={props.onOpenFind} />
                  <SmallBtn icon={MousePointer2} label="Select All" onClick={() => editor.chain().focus().selectAll().run()} />
                </div>
              </RibbonGroup>
            </>
          )}

          {/* ===== INSERT TAB ===== */}
          {activeTab === 'insert' && (
            <>
              <RibbonGroup label="Pages">
                <BigBtn
                  icon={FileText}
                  label="Cover Page"
                  onClick={() => {
                    editor.chain().focus('start').insertContent([
                      { type: 'heading', attrs: { level: 1, textAlign: 'center' }, content: [{ type: 'text', text: 'DOCUMENT TITLE' }] },
                      { type: 'paragraph', attrs: { textAlign: 'center' }, content: [{ type: 'text', text: 'Subtitle or Executive Summary · 2026' }] },
                      { type: 'pageBreak' },
                    ]).run();
                    props.onNotify('Cover page inserted');
                  }}
                />
                <BigBtn icon={FileInput} label="Blank Page" onClick={() => editor.chain().focus().insertPageBreak().run()} />
                <BigBtn icon={SeparatorHorizontal} label="Page Break" onClick={() => editor.chain().focus().insertPageBreak().run()} />
              </RibbonGroup>

              <RibbonGroup label="Tables">
                <AnchoredPopover
                  title="Insert Table"
                  align="left"
                  panelWidth={210}
                  triggerClassName="h-[60px] min-w-[50px] px-2 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] flex-col gap-1"
                  trigger={
                    <span className="flex flex-col items-center gap-1 text-[10.5px] font-medium">
                      <TableIcon className="w-4 h-4 text-[#1565C0]" />
                      <span>Table</span>
                    </span>
                  }
                >
                  {(close) => (
                    <div className="p-1 space-y-2 text-[#252525] dark:text-[#ECEEF2]">
                      <div className="text-[11px] font-medium text-center font-mono">
                        {gridHover.r} × {gridHover.c} Table
                      </div>
                      <div className="grid grid-cols-6 gap-1">
                        {Array.from({ length: 36 }).map((_, idx) => {
                          const r = Math.floor(idx / 6) + 1;
                          const c = (idx % 6) + 1;
                          const lit = r <= gridHover.r && c <= gridHover.c;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onMouseEnter={() => setGridHover({ r, c })}
                              onClick={() => {
                                editor.chain().focus().insertTable({ rows: r, cols: c, withHeaderRow: true }).run();
                                close();
                              }}
                              className={`w-6 h-5 rounded-[2px] border transition-colors ${
                                lit ? 'bg-[#FBEAEA] border-[#8B0000]' : 'border-[#D9DDE3] dark:border-[#2A2F3A]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </AnchoredPopover>
              </RibbonGroup>

              <RibbonGroup label="Illustrations">
                <BigBtn icon={ImageIcon} label="Pictures" accent="blue" onClick={props.onOpenImageModal} />
                <BigBtn
                  icon={Shapes}
                  label="Shapes"
                  onClick={() => {
                    editor.chain().focus().toggleCallout().run();
                    props.onNotify('Inserted callout shape box');
                  }}
                />
                <BigBtn
                  icon={BarChart3}
                  label="Chart"
                  onClick={() => {
                    if (inTable) {
                      props.onCreateChartFromTable();
                    } else {
                      editor.chain().focus().insertChartBlock({
                        title: 'Quarterly Performance',
                        type: 'bar',
                        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                        values: [42, 68, 59, 86],
                      }).run();
                      props.onNotify('Sample chart inserted');
                    }
                  }}
                />
                <BigBtn
                  icon={Layers}
                  label="SmartArt"
                  onClick={() => {
                    editor.chain().focus().insertContent([
                      { type: 'callout', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Process Flow:  1. Research  →  2. Draft  →  3. Review  →  4. Publish' }] }] },
                    ]).run();
                    props.onNotify('Process SmartArt inserted');
                  }}
                />
              </RibbonGroup>

              <RibbonGroup label="Links & Comments">
                <BigBtn icon={Link2} label="Link" onClick={props.onOpenLinkModal} />
                <BigBtn icon={BookMarked} label="Bookmark" onClick={props.onOpenOutline} />
                <BigBtn icon={MessageSquarePlus} label="Comment" accent="yellow" onClick={props.onOpenComments} />
              </RibbonGroup>

              <RibbonGroup label="Header & Footer">
                <BigBtn icon={Frame} label="Header" onClick={props.onOpenHeaderFooterModal} />
                <BigBtn icon={FileDown} label="Footer" onClick={props.onOpenHeaderFooterModal} />
                <BigBtn icon={FileSpreadsheet} label="Page #" onClick={props.onOpenHeaderFooterModal} />
              </RibbonGroup>

              <RibbonGroup label="Text & Symbols">
                <BigBtn icon={Type} label="Text Box" onClick={() => editor.chain().focus().toggleCallout().run()} />
                <BigBtn icon={Sparkles} label="Date/Time" onClick={() => insertDateStamp(editor, true)} />
                <BigBtn icon={Sigma} label="Equation" onClick={props.onOpenMathModal} />
                <BigBtn icon={Languages} label="Symbol" onClick={props.onOpenSymbolsModal} />
              </RibbonGroup>
            </>
          )}

          {/* ===== DRAW TAB ===== */}
          {activeTab === 'draw' && (
            <>
              <RibbonGroup label="Tools">
                <BigBtn icon={MousePointer2} label="Select" active={props.drawTool === 'select'} onClick={() => props.onDrawToolChange('select')} />
                <BigBtn icon={PenTool} label="Pen" active={props.drawTool === 'pen'} onClick={() => props.onDrawToolChange('pen')} />
                <BigBtn icon={Pencil} label="Pencil" active={props.drawTool === 'pencil'} onClick={() => props.onDrawToolChange('pencil')} />
                <BigBtn icon={Highlighter} label="Highlighter" active={props.drawTool === 'highlighter'} accent="yellow" onClick={() => props.onDrawToolChange('highlighter')} />
                <BigBtn icon={Eraser} label="Eraser" active={props.drawTool === 'eraser'} onClick={() => props.onDrawToolChange('eraser')} />
              </RibbonGroup>

              <RibbonGroup label="Pen Settings">
                <div className="flex flex-col gap-1.5 justify-center px-1">
                  <div className="flex items-center gap-1">
                    {['#8B0000', '#1565C0', '#FFC107', '#252525', '#15803D', '#7C3AED'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Ink color ${c}`}
                        onClick={() => props.onDrawColorChange(c)}
                        style={{ backgroundColor: c }}
                        className={`w-5 h-5 rounded-full border-2 ${
                          props.drawColor === c ? 'border-[#252525] scale-110' : 'border-white shadow-sm'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#666666]">
                    <span>Thickness</span>
                    <input
                      type="range"
                      min={1}
                      max={14}
                      value={props.drawWidth}
                      onChange={(e) => props.onDrawWidthChange(Number(e.target.value))}
                      className="w-24 accent-[#8B0000]"
                    />
                    <span className="font-mono tabular-nums w-6">{props.drawWidth}px</span>
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Convert & Stencils">
                <BigBtn icon={Ruler} label="Ruler" active={props.drawRulerOn} accent="blue" onClick={props.onToggleDrawRuler} />
                <BigBtn icon={Shapes} label="Ink to Shape" onClick={props.onDrawInkToShape} />
                <BigBtn icon={Play} label="Ink Replay" onClick={props.onDrawReplay} />
                <BigBtn icon={Trash2} label="Clear Ink" onClick={props.onDrawClear} />
              </RibbonGroup>
            </>
          )}

          {/* ===== DESIGN TAB ===== */}
          {activeTab === 'design' && (
            <>
              <RibbonGroup label="Document Formatting">
                <div className="flex items-center gap-1.5">
                  {THEME_PRESETS.map((theme, idx) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => props.onApplyTheme(theme.fontFamily, theme.pageBg, theme.headingColor)}
                      className={`h-[56px] px-2.5 rounded-[4px] border text-left flex flex-col justify-between py-1.5 transition-colors ${
                        idx === 0
                          ? 'border-[#8B0000]/60 bg-[#FBEAEA]/35 dark:bg-[#3A1919]/40 hover:border-[#8B0000]'
                          : 'border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#14161A] hover:border-[#1565C0]'
                      }`}
                    >
                      <span
                        className="text-[11px] font-bold whitespace-nowrap leading-none"
                        style={{ color: theme.headingColor }}
                      >
                        {theme.label}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="w-3.5 h-2 rounded-[1px]" style={{ backgroundColor: theme.headingColor }} />
                        <span
                          className="w-3.5 h-2 rounded-[1px]"
                          style={{ backgroundColor: idx === 0 ? '#1565C0' : idx === 1 ? '#666666' : '#FFC107' }}
                        />
                        <span
                          className="w-3.5 h-2 rounded-[1px] border border-black/15"
                          style={{ backgroundColor: idx === 0 ? '#FFC107' : theme.pageBg }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </RibbonGroup>

              <RibbonGroup label="Page Background">
                <BigBtn
                  icon={Stamp}
                  label="Watermark"
                  active={pageSetup.watermark.enabled}
                  onClick={() =>
                    props.onUpdatePageSetup({
                      watermark: { ...pageSetup.watermark, enabled: !pageSetup.watermark.enabled },
                    })
                  }
                />
                <AnchoredPopover
                  title="Page Color"
                  align="left"
                  panelWidth={160}
                  triggerClassName="h-[60px] min-w-[56px] px-2 rounded hover:bg-[#F3F4F6] flex-col gap-1"
                  trigger={
                    <span className="flex flex-col items-center gap-1 text-[10.5px] font-medium">
                      <Palette className="w-4 h-4 text-[#1565C0]" />
                      <span>Page Color</span>
                    </span>
                  }
                >
                  {(close) => (
                    <div className="space-y-1">
                      {PAGE_BG_SWATCHES.map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ backgroundColor: sw.hex });
                            close();
                          }}
                          className="w-full px-2 py-1.5 rounded flex items-center gap-2 text-[12px] hover:bg-[#F3F4F6]"
                        >
                          <span className="w-4 h-4 rounded border border-black/20" style={{ backgroundColor: sw.hex }} />
                          <span>{sw.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>
                <BigBtn
                  icon={Frame}
                  label="Page Borders"
                  active={pageSetup.pageBorder}
                  onClick={() => props.onUpdatePageSetup({ pageBorder: !pageSetup.pageBorder })}
                />
              </RibbonGroup>
            </>
          )}

          {/* ===== LAYOUT TAB ===== */}
          {activeTab === 'layout' && (
            <>
              <RibbonGroup label="Page Setup">
                <AnchoredPopover
                  title="Margins"
                  align="left"
                  panelWidth={190}
                  triggerClassName="h-[60px] min-w-[54px] px-2 rounded hover:bg-[#F3F4F6] flex-col gap-1"
                  trigger={
                    <span className="flex flex-col items-center gap-1 text-[10.5px] font-medium">
                      <LayoutGrid className="w-4 h-4" />
                      <span>Margins</span>
                    </span>
                  }
                >
                  {(close) => (
                    <div className="space-y-0.5 text-[12px] text-[#252525] dark:text-[#ECEEF2]">
                      {MARGIN_PRESETS.map((mp) => (
                        <button
                          key={mp.id}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ marginsIn: mp.margins });
                            close();
                          }}
                          className="w-full px-2 py-1.5 rounded hover:bg-[#FBEAEA] flex justify-between"
                        >
                          <span className="font-medium">{mp.label}</span>
                          <span className="text-[#666666] font-mono text-[11px]">{mp.summary}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          props.onOpenPageSetupModal();
                          close();
                        }}
                        className="w-full px-2 py-1.5 text-left border-t border-[#D9DDE3] mt-1 text-[#1565C0] font-medium"
                      >
                        Custom Margins…
                      </button>
                    </div>
                  )}
                </AnchoredPopover>

                <BigBtn
                  icon={RotateCcw}
                  label={pageSetup.orientation === 'portrait' ? 'Portrait' : 'Landscape'}
                  active={pageSetup.orientation === 'landscape'}
                  onClick={() =>
                    props.onUpdatePageSetup({
                      orientation: pageSetup.orientation === 'portrait' ? 'landscape' : 'portrait',
                    })
                  }
                />

                <AnchoredPopover
                  title="Paper Size"
                  align="left"
                  panelWidth={290}
                  triggerClassName="h-[60px] min-w-[56px] px-2 rounded hover:bg-[#F3F4F6] flex-col gap-1"
                  trigger={
                    <span className="flex flex-col items-center gap-1 text-[10.5px] font-medium">
                      <FileText className="w-4 h-4" />
                      <span>{PAPER_SIZES.find((s) => s.id === pageSetup.size)?.label || 'Custom'}</span>
                    </span>
                  }
                >
                  {(close) => (
                    <div className="space-y-0.5 text-[12px] text-[#252525] dark:text-[#ECEEF2] max-h-[300px] overflow-y-auto">
                      {PAPER_SIZES.map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ size: sz.id, widthIn: sz.widthIn, heightIn: sz.heightIn });
                            close();
                          }}
                          className={`w-full px-2 py-1.5 rounded flex items-center justify-between gap-2 text-left ${
                            pageSetup.size === sz.id
                              ? 'bg-[#FBEAEA] dark:bg-[#3A1919] text-[#8B0000] dark:text-[#FCA5A5] font-semibold'
                              : 'hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]'
                          }`}
                        >
                          <span className="truncate">{sz.label}</span>
                          <span className="text-[10px] font-mono text-[#666666] dark:text-[#9AA3B2] shrink-0">
                            {sz.dims.split(' · ')[0]}
                          </span>
                        </button>
                      ))}
                      <div className="border-t border-[#D9DDE3] dark:border-[#2A2F3A] my-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            props.onOpenPageSetupModal();
                          }}
                          className="w-full px-2 py-1.5 rounded text-left font-medium text-[#1565C0] hover:bg-[#EAF3FC] dark:hover:bg-[#1E2E45]"
                        >
                          More Paper Sizes / Custom…
                        </button>
                      </div>
                    </div>
                  )}
                </AnchoredPopover>

                <AnchoredPopover
                  title="Columns"
                  align="left"
                  panelWidth={130}
                  triggerClassName="h-[60px] min-w-[52px] px-2 rounded hover:bg-[#F3F4F6] flex-col gap-1"
                  trigger={
                    <span className="flex flex-col items-center gap-1 text-[10.5px] font-medium">
                      <Columns3 className="w-4 h-4" />
                      <span>Columns</span>
                    </span>
                  }
                >
                  {(close) => (
                    <div className="space-y-0.5 text-[12px]">
                      {([1, 2, 3] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => {
                            props.onUpdatePageSetup({ columns: n });
                            close();
                          }}
                          className="w-full px-2 py-1.5 rounded hover:bg-[#FBEAEA] text-left"
                        >
                          {n === 1 ? 'One Column' : n === 2 ? 'Two Columns' : 'Three Columns'}
                        </button>
                      ))}
                    </div>
                  )}
                </AnchoredPopover>

                <BigBtn icon={SeparatorHorizontal} label="Breaks" onClick={props.onOpenSectionModal} />
                <BigBtn
                  icon={ListOrdered}
                  label="Line Nos"
                  active={props.showLineNumbers}
                  onClick={props.onToggleLineNumbers}
                />
              </RibbonGroup>

              <RibbonGroup label="Paragraph">
                <div className="flex flex-col gap-1 justify-center text-[11px] px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-10 text-[#666666]">Indent</span>
                    <SmallBtn icon={IndentDecrease} title="Outdent" onClick={() => applyIndent(editor, 'out')} />
                    <SmallBtn icon={IndentIncrease} title="Indent" onClick={() => applyIndent(editor, 'in')} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-10 text-[#666666]">Space</span>
                    <button
                      type="button"
                      onClick={props.onOpenTypographyModal}
                      className="h-6 px-2 rounded border border-[#D9DDE3] hover:bg-[#F3F4F6] text-[11px]"
                    >
                      Before / After…
                    </button>
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Arrange">
                <BigBtn icon={Layers} label="Page Setup" onClick={props.onOpenPageSetupModal} />
              </RibbonGroup>
            </>
          )}

          {/* ===== REFERENCES TAB ===== */}
          {activeTab === 'references' && (
            <>
              <RibbonGroup label="Table of Contents">
                <BigBtn
                  icon={ListTree}
                  label="Add TOC"
                  onClick={() => {
                    const ok = insertTableOfContents(editor);
                    props.onNotify(ok ? 'Table of Contents inserted' : 'Add Heading 1–4 blocks first', ok ? 'default' : 'error');
                  }}
                />
                <BigBtn icon={BookOpen} label="Outline" onClick={props.onOpenOutline} />
              </RibbonGroup>

              <RibbonGroup label="Footnotes">
                <BigBtn icon={FileText} label="Footnotes" onClick={props.onOpenFootnotesModal} />
              </RibbonGroup>

              <RibbonGroup label="Citations & Bibliography">
                <BigBtn icon={BookMarked} label="Citations" accent="blue" onClick={props.onOpenCitationsModal} />
                <BigBtn icon={Sigma} label="Equation" onClick={props.onOpenMathModal} />
              </RibbonGroup>

              <RibbonGroup label="Captions & Research">
                <BigBtn
                  icon={ImageIcon}
                  label="Caption"
                  onClick={() => editor.chain().focus().insertContent('\nFigure 1. Descriptive caption text.').run()}
                />
                <BigBtn icon={Search} label="Lookup" onClick={props.onOpenThesaurus} />
              </RibbonGroup>
            </>
          )}

          {/* ===== MAILINGS TAB ===== */}
          {activeTab === 'mailings' && (
            <>
              <RibbonGroup label="Create">
                <BigBtn icon={Mail} label="Envelopes" onClick={props.onOpenMailMergeModal} />
                <BigBtn icon={FileSpreadsheet} label="Labels" onClick={props.onOpenMailMergeModal} />
              </RibbonGroup>

              <RibbonGroup label="Start Mail Merge">
                <BigBtn icon={Users} label="Recipients" accent="blue" onClick={props.onOpenMailMergeModal} />
              </RibbonGroup>

              <RibbonGroup label="Write & Insert Fields">
                <div className="flex flex-col gap-0.5">
                  <div className="flex gap-1">
                    {['FirstName', 'LastName', 'Company'].map((fld) => (
                      <button
                        key={fld}
                        type="button"
                        onClick={() => props.onInsertMergeField(fld)}
                        className="h-6 px-2 rounded border border-[#1565C0]/30 bg-[#EAF3FC] text-[#0D3B66] text-[10.5px] font-mono hover:bg-[#DCEBFA]"
                      >
                        «{fld}»
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    {['Title', 'City', 'Email'].map((fld) => (
                      <button
                        key={fld}
                        type="button"
                        onClick={() => props.onInsertMergeField(fld)}
                        className="h-6 px-2 rounded border border-[#1565C0]/30 bg-[#EAF3FC] text-[#0D3B66] text-[10.5px] font-mono hover:bg-[#DCEBFA]"
                      >
                        «{fld}»
                      </button>
                    ))}
                  </div>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Preview & Finish">
                <BigBtn icon={Eye} label="Preview Merge" onClick={props.onOpenMailMergeModal} />
                <BigBtn icon={Play} label="Finish Merge" accent="red" onClick={props.onOpenMailMergeModal} />
              </RibbonGroup>
            </>
          )}

          {/* ===== REVIEW TAB ===== */}
          {activeTab === 'review' && (
            <>
              <RibbonGroup label="Proofing">
                <BigBtn icon={SpellCheck} label="Editor" onClick={props.onOpenProofread} />
                <BigBtn icon={BookA} label="Dictionary" onClick={props.onOpenDictionary} />
                <BigBtn icon={Sparkles} label="Thesaurus" onClick={props.onOpenThesaurus} />
                <BigBtn icon={FileText} label="Word Count" onClick={props.onOpenStatsModal} />
              </RibbonGroup>

              <RibbonGroup label="Speech & Language">
                <BigBtn
                  icon={Volume2}
                  label={props.isSpeaking ? 'Stop Audio' : 'Read Aloud'}
                  active={props.isSpeaking}
                  accent="blue"
                  onClick={props.onToggleReadAloud}
                />
                <BigBtn icon={Languages} label="Language" onClick={props.onOpenProofread} />
              </RibbonGroup>

              <RibbonGroup label="Comments">
                <BigBtn icon={MessageSquarePlus} label="New Comment" accent="yellow" onClick={props.onOpenComments} />
              </RibbonGroup>

              <RibbonGroup label="Tracking">
                <BigBtn
                  icon={GitCompare}
                  label="Track Changes"
                  active={props.trackChanges}
                  accent="yellow"
                  onClick={props.onToggleTrackChanges}
                />
                <div className="flex flex-col gap-0.5 justify-center px-1">
                  <span className="text-[10px] text-[#666666]">Display for Review</span>
                  <select
                    aria-label="Markup display mode"
                    value={props.markupMode}
                    onChange={(e) => props.onMarkupModeChange(e.target.value as MarkupMode)}
                    className="h-6 px-1.5 rounded border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#14161A] text-[11px]"
                  >
                    <option value="all">All Markup</option>
                    <option value="simple">Simple Markup</option>
                    <option value="none">No Markup</option>
                    <option value="original">Original</option>
                  </select>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Changes">
                <BigBtn icon={CheckCheck} label="Accept All" onClick={props.onAcceptAllChanges} />
                <BigBtn icon={XCircle} label="Reject All" onClick={props.onRejectAllChanges} />
              </RibbonGroup>

              <RibbonGroup label="Compare & Protect">
                <BigBtn icon={GitCompare} label="Compare" onClick={props.onOpenCompareModal} />
                <BigBtn
                  icon={Lock}
                  label="Protect"
                  active={props.restrictEditing}
                  onClick={props.onOpenRestrictModal}
                />
              </RibbonGroup>
            </>
          )}

          {/* ===== VIEW TAB ===== */}
          {activeTab === 'view' && (
            <>
              <RibbonGroup label="Views">
                <BigBtn icon={BookOpen} label="Read Mode" active={props.docViewMode === 'read'} onClick={() => props.onDocViewModeChange('read')} />
                <BigBtn icon={FileText} label="Print Layout" active={props.docViewMode === 'print'} onClick={() => props.onDocViewModeChange('print')} />
                <BigBtn icon={Globe} label="Web Layout" active={props.docViewMode === 'web'} onClick={() => props.onDocViewModeChange('web')} />
                <BigBtn icon={ListTree} label="Outline" active={props.docViewMode === 'outline'} onClick={() => props.onDocViewModeChange('outline')} />
                <BigBtn icon={FileCode2} label="Draft" active={props.docViewMode === 'draft'} onClick={() => props.onDocViewModeChange('draft')} />
              </RibbonGroup>

              <RibbonGroup label="Page Movement">
                <BigBtn icon={MoveVertical} label="Vertical" active={props.pageMovement === 'vertical'} onClick={() => props.onPageMovementChange('vertical')} />
                <BigBtn icon={MoveHorizontal} label="Side to Side" active={props.pageMovement === 'sideToSide'} onClick={() => props.onPageMovementChange('sideToSide')} />
              </RibbonGroup>

              <RibbonGroup label="Show">
                <div className="flex flex-col gap-0.5 justify-center px-1 text-[11.5px]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={props.showRuler} onChange={props.onToggleRuler} className="accent-[#8B0000]" />
                    <span>Ruler</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={props.showGridlines} onChange={props.onToggleGridlines} className="accent-[#8B0000]" />
                    <span>Gridlines</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={props.showThumbnails} onChange={props.onToggleThumbnails} className="accent-[#8B0000]" />
                    <span>Page Pane</span>
                  </label>
                </div>
              </RibbonGroup>

              <RibbonGroup label="Zoom">
                <BigBtn icon={ZoomIn} label="100%" onClick={() => props.onZoomChange(1)} />
                <div className="flex flex-col justify-center gap-0.5 text-[11px]">
                  <SmallBtn icon={FileText} label="One Page" onClick={() => props.onZoomChange(0.75)} />
                  <SmallBtn icon={Maximize2} label="Page Width" onClick={() => props.onZoomChange(1.15)} />
                  <SmallBtn
                    icon={Columns3}
                    label="Multiple Pages"
                    onClick={() => {
                      props.onZoomChange(0.6);
                      props.onPageMovementChange('sideToSide');
                    }}
                  />
                </div>
                <BigBtn icon={Maximize2} label="Focus" onClick={props.onEnterFocusMode} />
              </RibbonGroup>

              <RibbonGroup label="Macros">
                <BigBtn icon={Play} label="Macros" accent="blue" onClick={props.onOpenMacrosModal} />
              </RibbonGroup>
            </>
          )}

          {/* ===== HELP TAB ===== */}
          {activeTab === 'help' && (
            <>
              <RibbonGroup label="Help & Learning">
                <BigBtn icon={HelpCircle} label="Help Pane" accent="blue" onClick={props.onOpenHelpPane} />
                <BigBtn icon={Search} label="Tell Me" onClick={props.onOpenPalette} />
                <BigBtn icon={Keyboard} label="Shortcuts" onClick={props.onOpenShortcutsModal} />
                <BigBtn icon={Info} label="About Word" onClick={props.onOpenAboutModal} />
              </RibbonGroup>
            </>
          )}

          {/* ===== CONTEXTUAL: TABLE DESIGN ===== */}
          {activeTab === 'tableDesign' && (
            <>
              <RibbonGroup label="Table Styles">
                <BigBtn
                  icon={TableIcon}
                  label="Banded Red"
                  onClick={() => {
                    applyBandedRows(editor, '#FBEAEA');
                    props.onNotify('Applied red banded rows');
                  }}
                />
                <BigBtn
                  icon={TableIcon}
                  label="Banded Blue"
                  accent="blue"
                  onClick={() => {
                    applyBandedRows(editor, '#EAF3FC');
                    props.onNotify('Applied blue banded rows');
                  }}
                />
                <AnchoredPopover
                  title="Cell Shading"
                  align="left"
                  panelWidth={160}
                  triggerClassName="h-[60px] min-w-[54px] px-2 rounded hover:bg-[#F3F4F6] flex-col gap-1"
                  trigger={
                    <span className="flex flex-col items-center gap-1 text-[10.5px] font-medium">
                      <Palette className="w-4 h-4" />
                      <span>Shading</span>
                    </span>
                  }
                >
                  {(close) => (
                    <div className="grid grid-cols-5 gap-1 p-1">
                      {CELL_SHADING_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          style={{ backgroundColor: hex }}
                          onClick={() => {
                            editor.chain().focus().updateAttributes('tableCell', { backgroundColor: hex }).run();
                            close();
                          }}
                          className="w-6 h-5 rounded border border-black/15"
                        />
                      ))}
                    </div>
                  )}
                </AnchoredPopover>
              </RibbonGroup>
              <RibbonGroup label="Borders">
                <SmallBtn icon={Frame} label="All" onClick={() => applyTableBorders(editor, 'solid', '#C2C8D1')} />
                <SmallBtn icon={Frame} label="Dashed" onClick={() => applyTableBorders(editor, 'dashed', '#8B0000')} />
                <SmallBtn icon={XCircle} label="None" onClick={() => applyTableBorders(editor, 'none', 'transparent')} />
              </RibbonGroup>
            </>
          )}

          {/* ===== CONTEXTUAL: TABLE LAYOUT ===== */}
          {activeTab === 'tableLayout' && (
            <>
              <RibbonGroup label="Rows & Columns">
                <div className="flex flex-col gap-0.5">
                  <div className="flex gap-0.5">
                    <SmallBtn icon={Plus} label="Row Above" onClick={() => editor.chain().focus().addRowBefore().run()} />
                    <SmallBtn icon={Plus} label="Row Below" onClick={() => editor.chain().focus().addRowAfter().run()} />
                    <SmallBtn icon={Trash2} label="Del Row" onClick={() => editor.chain().focus().deleteRow().run()} />
                  </div>
                  <div className="flex gap-0.5">
                    <SmallBtn icon={Plus} label="Col Left" onClick={() => editor.chain().focus().addColumnBefore().run()} />
                    <SmallBtn icon={Plus} label="Col Right" onClick={() => editor.chain().focus().addColumnAfter().run()} />
                    <SmallBtn icon={Trash2} label="Del Col" onClick={() => editor.chain().focus().deleteColumn().run()} />
                  </div>
                </div>
              </RibbonGroup>
              <RibbonGroup label="Merge & Align">
                <div className="flex flex-col gap-0.5">
                  <div className="flex gap-0.5">
                    <SmallBtn icon={Merge} label="Merge" onClick={() => editor.chain().focus().mergeCells().run()} />
                    <SmallBtn icon={Split} label="Split" onClick={() => editor.chain().focus().splitCell().run()} />
                    <SmallBtn icon={Columns3} label="Distribute" onClick={() => distributeColumnsEvenly(editor)} />
                  </div>
                  <div className="flex gap-0.5">
                    <SmallBtn icon={AlignLeft} label="Top" onClick={() => setCellVerticalAlign(editor, 'top')} />
                    <SmallBtn icon={AlignCenter} label="Mid" onClick={() => setCellVerticalAlign(editor, 'middle')} />
                    <SmallBtn icon={AlignRight} label="Bot" onClick={() => setCellVerticalAlign(editor, 'bottom')} />
                  </div>
                </div>
              </RibbonGroup>
              <RibbonGroup label="Data">
                <BigBtn icon={BarChart3} label="Sort A–Z" onClick={() => sortTableByActiveColumn(editor, 'asc', false)} />
                <BigBtn icon={BarChart3} label="Chart" accent="blue" onClick={props.onCreateChartFromTable} />
              </RibbonGroup>
            </>
          )}

          {/* ===== CONTEXTUAL: PICTURE FORMAT ===== */}
          {activeTab === 'pictureFormat' && (
            <RibbonGroup label="Picture Size & Alignment">
              <BigBtn icon={ImageIcon} label="Properties" accent="blue" onClick={props.onOpenProperties} />
              <SmallBtn icon={AlignLeft} label="Left" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'left' }).run()} />
              <SmallBtn icon={AlignCenter} label="Center" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'center' }).run()} />
              <SmallBtn icon={AlignRight} label="Right" onClick={() => editor.chain().focus().updateAttributes('image', { align: 'right' }).run()} />
              <SmallBtn icon={Maximize2} label="50%" onClick={() => editor.chain().focus().updateAttributes('image', { width: '50%' }).run()} />
              <SmallBtn icon={Maximize2} label="75%" onClick={() => editor.chain().focus().updateAttributes('image', { width: '75%' }).run()} />
              <SmallBtn icon={Maximize2} label="100%" onClick={() => editor.chain().focus().updateAttributes('image', { width: '100%' }).run()} />
            </RibbonGroup>
          )}

          {/* ===== CONTEXTUAL: CHART / EQUATION / HEADER ===== */}
          {activeTab === 'chartDesign' && (
            <RibbonGroup label="Chart Tools">
              <BigBtn icon={BarChart3} label="From Table" accent="blue" onClick={props.onCreateChartFromTable} />
              <BigBtn icon={Trash2} label="Remove" onClick={() => editor.chain().focus().deleteSelection().run()} />
            </RibbonGroup>
          )}
          {activeTab === 'equation' && (
            <RibbonGroup label="Equation Tools">
              <BigBtn icon={Sigma} label="New Equation" accent="blue" onClick={props.onOpenMathModal} />
              <BigBtn icon={Languages} label="Symbols" onClick={props.onOpenSymbolsModal} />
            </RibbonGroup>
          )}
          {activeTab === 'headerFooter' && (
            <RibbonGroup label="Header & Footer Tools">
              <BigBtn icon={Frame} label="Edit Header/Footer" accent="blue" onClick={props.onOpenHeaderFooterModal} />
            </RibbonGroup>
          )}
        </div>
      )}
    </div>
  );
}
