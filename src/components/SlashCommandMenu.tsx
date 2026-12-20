import { useEffect, useMemo, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Code2,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  List,
  ListOrdered,
  Minus,
  Quote,
  Scissors,
  SeparatorHorizontal,
  Sigma,
  Table,
} from 'lucide-react';
import { insertDateStamp, insertTableOfContents } from '../lib/editorActions';

interface SlashItem {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  run: (editor: Editor, extras: SlashExtras) => void;
}

export interface SlashExtras {
  onOpenImageModal: () => void;
  onOpenMathModal: () => void;
  onOpenFootnoteModal: () => void;
  onOpenSectionModal: () => void;
}

const SLASH_ITEMS: SlashItem[] = [
  { id: 'h1', label: 'Heading 1', description: 'Large section title', icon: Heading1, run: (ed) => ed.chain().focus().toggleHeading({ level: 1 }).run() },
  { id: 'h2', label: 'Heading 2', description: 'Medium subsection heading', icon: Heading2, run: (ed) => ed.chain().focus().toggleHeading({ level: 2 }).run() },
  { id: 'h3', label: 'Heading 3', description: 'Small heading', icon: Heading3, run: (ed) => ed.chain().focus().toggleHeading({ level: 3 }).run() },
  { id: 'table', label: 'Table 3×3', description: 'Insert structured table', icon: Table, run: (ed) => ed.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { id: 'bullet', label: 'Bullet list', description: 'Simple bulleted items', icon: List, run: (ed) => ed.chain().focus().toggleBulletList().run() },
  { id: 'numbered', label: 'Numbered list', description: 'Sequential numbered list', icon: ListOrdered, run: (ed) => ed.chain().focus().toggleOrderedList().run() },
  { id: 'todo', label: 'Checklist', description: 'Interactive task list', icon: CheckSquare, run: (ed) => ed.chain().focus().toggleTaskList().run() },
  { id: 'quote', label: 'Quote block', description: 'Indented editorial quote', icon: Quote, run: (ed) => ed.chain().focus().toggleBlockquote().run() },
  { id: 'callout', label: 'Callout box', description: 'Highlighted note panel', icon: FileText, run: (ed) => ed.chain().focus().toggleCallout().run() },
  { id: 'code', label: 'Code block', description: 'Monospace formatted code', icon: Code2, run: (ed) => ed.chain().focus().toggleCodeBlock().run() },
  { id: 'image', label: 'Image', description: 'Upload or link image', icon: ImagePlus, run: (_ed, ex) => ex.onOpenImageModal() },
  { id: 'math', label: 'Math equation', description: 'LaTeX display equation (KaTeX)', icon: Sigma, run: (_ed, ex) => ex.onOpenMathModal() },
  { id: 'footnote', label: 'Footnote', description: 'Numbered inline reference', icon: BookOpen, run: (_ed, ex) => ex.onOpenFootnoteModal() },
  { id: 'toc', label: 'Table of contents', description: 'Auto-generate from headings', icon: FileText, run: (ed) => insertTableOfContents(ed) },
  { id: 'date', label: 'Date stamp', description: 'Insert today’s date', icon: Calendar, run: (ed) => insertDateStamp(ed) },
  { id: 'hr', label: 'Divider', description: 'Horizontal rule', icon: Minus, run: (ed) => ed.chain().focus().setHorizontalRule().run() },
  { id: 'pagebreak', label: 'Page break', description: 'Start new printed page', icon: SeparatorHorizontal, run: (ed) => ed.chain().focus().insertPageBreak().run() },
  { id: 'section', label: 'Section break', description: 'Switch orientation or header', icon: Scissors, run: (_ed, ex) => ex.onOpenSectionModal() },
];

interface SlashCommandMenuProps {
  editor: Editor;
  open: boolean;
  query: string;
  position: { top: number; left: number };
  extras: SlashExtras;
  onClose: () => void;
}

export function SlashCommandMenu({
  editor,
  open,
  query,
  position,
  extras,
  onClose,
}: SlashCommandMenuProps) {
  const [idx, setIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SLASH_ITEMS;
    return SLASH_ITEMS.filter((item) =>
      `${item.label} ${item.description}`.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    setIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[idx]) {
        e.preventDefault();
        applySlashItem(filtered[idx]);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  if (!open || filtered.length === 0) return null;

  const applySlashItem = (item: SlashItem) => {
    const { from } = editor.state.selection;
    const slashLen = query.length + 1;
    const deleteFrom = Math.max(0, from - slashLen);
    editor.chain().focus().deleteRange({ from: deleteFrom, to: from }).run();
    item.run(editor, extras);
    onClose();
  };

  return (
    <div
      role="listbox"
      aria-label="Insert block"
      style={{
        top: Math.min(window.innerHeight - 320, Math.max(12, position.top)),
        left: Math.min(window.innerWidth - 260, Math.max(12, position.left)),
      }}
      className="no-print fixed z-50 w-[250px] max-h-[300px] overflow-y-auto p-1.5 rounded-xl bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-2xl animate-pop-in"
    >
      <div className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#94a3b8]">
        Insert block
      </div>
      {filtered.map((item, i) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => setIdx(i)}
            onClick={() => applySlashItem(item)}
            className={`w-full px-2 py-1.5 rounded-lg flex items-center gap-2.5 text-left transition-colors ${
              i === idx
                ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0 opacity-80" />
            <div className="min-w-0">
              <div className="text-[12.5px] font-medium truncate">{item.label}</div>
              <div className="text-[10.5px] text-[#5c6475] dark:text-[#94a3b8] truncate">
                {item.description}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
