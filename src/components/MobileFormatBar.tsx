import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  CheckSquare,
  Code2,
  Eraser,
  FileText,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Plus,
  Redo2,
  RemoveFormatting,
  SeparatorHorizontal,
  Sigma,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  Type,
  Underline,
  Undo2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  HIGHLIGHT_COLOR_SWATCHES,
  LINE_SPACING_PRESETS,
  STYLE_OPTIONS,
  TEXT_COLOR_SWATCHES,
} from '../types/editor';
import {
  applyBlockStyle,
  applyIndent,
  clearAllFormatting,
  getActiveFontLabel,
  getActiveFontSize,
  getActiveStyle,
  stepFontSize,
} from '../lib/editorActions';

import { FontPickerMenu } from './FontPickerMenu';

interface MobileFormatBarProps {
  editor: Editor;
  recentFonts: string[];
  onSelectFont: (label: string, value: string) => void;
  onNotify: (msg: string) => void;
  onOpenLinkModal: () => void;
  onOpenImageModal: () => void;
  onOpenSymbolsModal: () => void;
}

function ThumbButton({
  active = false,
  disabled = false,
  label,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active || undefined}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`min-w-[44px] min-h-[44px] rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
        active
          ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
          : 'text-[#374151] dark:text-[#cbd5e1] active:bg-[#f0f2f5] dark:active:bg-[#1f2633]'
      } disabled:opacity-35`}
    >
      {children}
    </button>
  );
}

export function MobileFormatBar({
  editor,
  recentFonts,
  onSelectFont,
  onNotify,
  onOpenLinkModal,
  onOpenImageModal,
  onOpenSymbolsModal,
}: MobileFormatBarProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<'style' | 'font' | 'color' | 'insert'>('style');

  const activeStyle = getActiveStyle(editor);
  const activeFontLabel = getActiveFontLabel(editor);
  const activeFontSize = getActiveFontSize(editor);
  const activeTextColor = (editor.getAttributes('textStyle').color as string) || null;
  const activeHighlight = (editor.getAttributes('highlight').color as string) || null;

  return (
    <>
      {/* Sticky thumb-zone formatting bar (compact 48px height) */}
      <nav
        aria-label="Mobile formatting bar"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#161b24]/95 backdrop-blur-md border-t border-[#e2e5eb] dark:border-[#262d3b] pb-safe"
      >
        <div className="flex items-center h-12 px-1 gap-0.5">
          <button
            type="button"
            aria-label="Open full formatting and insert panel"
            aria-expanded={sheetOpen}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setSheetOpen(true)}
            className="min-w-[48px] min-h-[44px] px-2 rounded-md inline-flex items-center justify-center gap-1 bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] font-semibold text-[13px] shrink-0"
          >
            <Type className="w-4 h-4" />
            <span>Aa</span>
          </button>

          <span aria-hidden="true" className="h-5 w-px bg-[#e2e5eb] dark:bg-[#262d3b] mx-0.5 shrink-0" />

          <div className="flex items-center overflow-x-auto no-scrollbar gap-0.5 flex-1">
            <ThumbButton label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
              <Undo2 className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
              <Redo2 className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
              <Bold className="w-[18px] h-[18px]" strokeWidth={2.25} />
            </ThumbButton>
            <ThumbButton label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
              <Italic className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Underline" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
              <Underline className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Checklist" active={editor.isActive('taskList')} onClick={() => editor.chain().focus().toggleTaskList().run()}>
              <CheckSquare className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
              <List className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
              <ListOrdered className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
              <AlignLeft className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
              <AlignCenter className="w-[18px] h-[18px]" />
            </ThumbButton>
            <ThumbButton label="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()}>
              <AlignRight className="w-[18px] h-[18px]" />
            </ThumbButton>
          </div>
        </div>
      </nav>

      {/* Slide-up Full Format & Insert Bottom Sheet */}
      {sheetOpen && (
        <div className="no-print md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            onClick={() => setSheetOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Format and insert"
            className="relative bg-white dark:bg-[#161b24] rounded-t-2xl border-t border-[#e2e5eb] dark:border-[#262d3b] shadow-2xl max-h-[82vh] flex flex-col animate-sheet-up pb-safe"
          >
            <div className="pt-2.5 px-4 pb-2 shrink-0">
              <div className="w-10 h-1 bg-[#d5dae3] dark:bg-[#334155] rounded-full mx-auto mb-2" />
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#141821] dark:text-[#e8ecf4]">Format & Insert</h2>
                <button
                  type="button"
                  aria-label="Close formatting panel"
                  onClick={() => setSheetOpen(false)}
                  className="min-w-[44px] min-h-[44px] -mr-2 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-6 gap-1.5 mt-1">
                <button
                  type="button"
                  aria-label="Bold"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('bold') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                >
                  <Bold className="w-[18px] h-[18px]" strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  aria-label="Italic"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('italic') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                >
                  <Italic className="w-[18px] h-[18px]" />
                </button>
                <button
                  type="button"
                  aria-label="Underline"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                  className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('underline') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                >
                  <Underline className="w-[18px] h-[18px]" />
                </button>
                <button
                  type="button"
                  aria-label="Strikethrough"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleStrike().run()}
                  className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('strike') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                >
                  <Strikethrough className="w-[18px] h-[18px]" />
                </button>
                <button
                  type="button"
                  aria-label="Subscript"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleSubscript().run()}
                  className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('subscript') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                >
                  <Subscript className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Superscript"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().toggleSuperscript().run()}
                  className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('superscript') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                >
                  <Superscript className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 bg-[#f4f5f7] dark:bg-[#0e1117] rounded-lg mt-3">
                {(['style', 'font', 'color', 'insert'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSheetTab(tab)}
                    className={`h-9 rounded-md text-[12.5px] font-medium capitalize transition-colors ${
                      sheetTab === tab
                        ? 'bg-white dark:bg-[#1f2633] text-[#141821] dark:text-[#e8ecf4] shadow-sm'
                        : 'text-[#5c6475] dark:text-[#94a3b8]'
                    }`}
                  >
                    {tab === 'style' ? 'Paragraph' : tab === 'font' ? 'Font' : tab === 'color' ? 'Color' : 'Insert'}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto px-4 pb-5 pt-2 flex-1">
              {sheetTab === 'style' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    {STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyBlockStyle(editor, opt.id)}
                        className={`w-full min-h-[44px] px-3 rounded-lg flex items-center justify-between text-left ${
                          activeStyle.id === opt.id
                            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                            : 'bg-[#f8f9fb] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'
                        }`}
                      >
                        <span className={opt.previewClass}>{opt.label}</span>
                        {activeStyle.id === opt.id && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>

                  <div>
                    <p className="text-[12px] font-medium text-[#5c6475] dark:text-[#94a3b8] mb-1.5">Line spacing</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {LINE_SPACING_PRESETS.slice(0, 6).map((ls) => (
                        <button
                          key={ls.value}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => editor.chain().focus().setLineHeight(ls.value).run()}
                          className="h-10 rounded-lg bg-[#f4f5f7] dark:bg-[#0e1117] text-[12px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                        >
                          {ls.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'left', icon: AlignLeft, label: 'Left' },
                        { id: 'center', icon: AlignCenter, label: 'Center' },
                        { id: 'right', icon: AlignRight, label: 'Right' },
                        { id: 'justify', icon: AlignJustify, label: 'Justify' },
                      ] as const
                    ).map(({ id, icon: Icon, label }) => (
                      <button
                        key={id}
                        type="button"
                        aria-label={`Align ${label}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => editor.chain().focus().setTextAlign(id).run()}
                        className={`h-11 rounded-lg flex items-center justify-center ${
                          editor.isActive({ textAlign: id })
                            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                            : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => editor.chain().focus().toggleBulletList().run()}
                      className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('bulletList') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => editor.chain().focus().toggleOrderedList().run()}
                      className={`h-11 rounded-lg flex items-center justify-center ${editor.isActive('orderedList') ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]' : 'bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]'}`}
                    >
                      <ListOrdered className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyIndent(editor, 'out')}
                      className="h-11 rounded-lg flex items-center justify-center bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]"
                    >
                      <IndentDecrease className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyIndent(editor, 'in')}
                      className="h-11 rounded-lg flex items-center justify-center bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]"
                    >
                      <IndentIncrease className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      clearAllFormatting(editor);
                      onNotify('Formatting cleared');
                      setSheetOpen(false);
                    }}
                    className="w-full h-11 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] text-[13px] font-medium text-[#374151] dark:text-[#cbd5e1] flex items-center justify-center gap-2"
                  >
                    <RemoveFormatting className="w-4 h-4" />
                    Clear all formatting
                  </button>
                </div>
              )}

              {sheetTab === 'font' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b]">
                    <span className="text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]">Font size</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => stepFontSize(editor, -1)}
                        className="w-10 h-10 rounded-lg bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-14 text-center font-mono tabular-nums text-[14px] font-semibold text-[#141821] dark:text-[#e8ecf4]">
                        {activeFontSize} pt
                      </span>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => stepFontSize(editor, 1)}
                        className="w-10 h-10 rounded-lg bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <FontPickerMenu
                    activeFontLabel={activeFontLabel}
                    recentFonts={recentFonts}
                    onSelect={onSelectFont}
                    compact
                  />
                </div>
              )}

              {sheetTab === 'color' && (
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]">Text color</span>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().unsetColor().run()} className="inline-flex items-center gap-1 text-[12px] text-[#5c6475] dark:text-[#94a3b8]">
                        <Eraser className="w-3.5 h-3.5" /> Default
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {TEXT_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => editor.chain().focus().setColor(hex).run()}
                          style={{ backgroundColor: hex }}
                          className="h-11 rounded-lg border border-black/10 flex items-center justify-center"
                        >
                          {activeTextColor?.toLowerCase() === hex.toLowerCase() && (
                            <Check className={`w-4 h-4 ${hex === '#FFFFFF' ? 'text-[#141821]' : 'text-white'}`} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]">Highlight</span>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().unsetHighlight().run()} className="inline-flex items-center gap-1 text-[12px] text-[#5c6475] dark:text-[#94a3b8]">
                        <Eraser className="w-3.5 h-3.5" /> None
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {HIGHLIGHT_COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => editor.chain().focus().setHighlight({ color: hex }).run()}
                          style={{ backgroundColor: hex }}
                          className="h-11 rounded-lg border border-black/10 flex items-center justify-center"
                        >
                          {activeHighlight?.toLowerCase() === hex.toLowerCase() && (
                            <Check className="w-4 h-4 text-[#141821]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {sheetTab === 'insert' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
                      setSheetOpen(false);
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <Table className="w-4 h-4 text-[#1d4ed8] dark:text-[#60a5fa]" /> Table 3×3
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      onOpenImageModal();
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <ImagePlus className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Image
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      onOpenLinkModal();
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <Link2 className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().toggleCallout().run();
                      setSheetOpen(false);
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <FileText className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Callout
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().toggleCodeBlock().run();
                      setSheetOpen(false);
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <Code2 className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Code block
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().insertPageBreak().run();
                      setSheetOpen(false);
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <SeparatorHorizontal className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Page break
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().setHorizontalRule().run();
                      setSheetOpen(false);
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <Minus className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Divider
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      onOpenSymbolsModal();
                    }}
                    className="h-12 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] flex items-center justify-center gap-2 text-[13px] font-medium text-[#141821] dark:text-[#e8ecf4]"
                  >
                    <Sigma className="w-4 h-4 text-[#5c6475] dark:text-[#94a3b8]" /> Symbols
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
