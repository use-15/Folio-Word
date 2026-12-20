import { BubbleMenu, type Editor } from '@tiptap/react';
import {
  Bold,
  Highlighter,
  Italic,
  Link2,
  MessageSquarePlus,
  Strikethrough,
  Underline,
} from 'lucide-react';
import { TEXT_COLOR_SWATCHES } from '../types/editor';
import { ColorPickerPopover } from './ColorPickerPopover';

interface SelectionBubbleMenuProps {
  editor: Editor;
  onOpenLinkModal: () => void;
  onAddComment: () => void;
}

export function SelectionBubbleMenu({
  editor,
  onOpenLinkModal,
  onAddComment,
}: SelectionBubbleMenuProps) {
  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ duration: 130, offset: [0, 8], placement: 'top' }}
      shouldShow={({ state }) => {
        const { from, to, empty } = state.selection;
        if (empty || from === to) return false;
        if (editor.isActive('image')) return false;
        return true;
      }}
      className="no-print flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-xl shadow-slate-900/15"
    >
      <button
        type="button"
        title="Bold"
        aria-label="Bold"
        aria-pressed={editor.isActive('bold')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
          editor.isActive('bold')
            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
        }`}
      >
        <Bold className="w-3.5 h-3.5" strokeWidth={2.25} />
      </button>

      <button
        type="button"
        title="Italic"
        aria-label="Italic"
        aria-pressed={editor.isActive('italic')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
          editor.isActive('italic')
            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
        }`}
      >
        <Italic className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Underline"
        aria-label="Underline"
        aria-pressed={editor.isActive('underline')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
          editor.isActive('underline')
            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
        }`}
      >
        <Underline className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Strikethrough"
        aria-label="Strikethrough"
        aria-pressed={editor.isActive('strike')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
          editor.isActive('strike')
            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
        }`}
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </button>

      <span aria-hidden="true" className="h-4 w-px bg-[#e2e5eb] dark:bg-[#262d3b] mx-0.5" />

      <ColorPickerPopover
        title="Text color"
        variant="text"
        swatches={TEXT_COLOR_SWATCHES}
        activeColor={(editor.getAttributes('textStyle').color as string) || null}
        onSelect={(color) => {
          if (color) editor.chain().focus().setColor(color).run();
          else editor.chain().focus().unsetColor().run();
        }}
      />

      <button
        type="button"
        title="Highlight selection"
        aria-label="Highlight selection"
        aria-pressed={editor.isActive('highlight')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHighlight({ color: '#fef08a' }).run()}
        className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
          editor.isActive('highlight')
            ? 'bg-[#fef08a] text-[#141821]'
            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
        }`}
      >
        <Highlighter className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Add or edit link"
        aria-label="Add or edit link"
        aria-pressed={editor.isActive('link')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onOpenLinkModal}
        className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors ${
          editor.isActive('link')
            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
        }`}
      >
        <Link2 className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Comment on selection"
        aria-label="Comment on selection"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onAddComment}
        className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] transition-colors"
      >
        <MessageSquarePlus className="w-3.5 h-3.5" />
      </button>
    </BubbleMenu>
  );
}
