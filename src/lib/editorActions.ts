import type { Editor } from '@tiptap/react';
import {
  STYLE_OPTIONS,
  type FormatPainterState,
  type StyleOption,
} from '../types/editor';
import { FONT_CATALOG } from './fonts';

export function getActiveStyle(editor: Editor): StyleOption {
  if (editor.isActive('heading', { level: 1 })) return STYLE_OPTIONS[1];
  if (editor.isActive('heading', { level: 2 })) return STYLE_OPTIONS[2];
  if (editor.isActive('heading', { level: 3 })) return STYLE_OPTIONS[3];
  if (editor.isActive('heading', { level: 4 })) return STYLE_OPTIONS[4];
  if (editor.isActive('blockquote')) return STYLE_OPTIONS[5];
  if (editor.isActive('callout')) return STYLE_OPTIONS[6];
  return STYLE_OPTIONS[0];
}

export function applyBlockStyle(editor: Editor, styleId: StyleOption['id']): void {
  const chain = editor.chain().focus();
  switch (styleId) {
    case 'paragraph':
      chain.setParagraph().run();
      break;
    case 'h1':
      chain.toggleHeading({ level: 1 }).run();
      break;
    case 'h2':
      chain.toggleHeading({ level: 2 }).run();
      break;
    case 'h3':
      chain.toggleHeading({ level: 3 }).run();
      break;
    case 'h4':
      chain.toggleHeading({ level: 4 }).run();
      break;
    case 'blockquote':
      chain.toggleBlockquote().run();
      break;
    case 'callout':
      chain.toggleCallout().run();
      break;
  }
}

export function getActiveFontLabel(editor: Editor): string {
  const raw = editor.getAttributes('textStyle').fontFamily as string | undefined;
  if (!raw) return 'DM Sans';
  const match = FONT_CATALOG.find(
    (opt) => opt.value === raw || raw.toLowerCase().includes(opt.label.toLowerCase()),
  );
  return match ? match.label : raw.replace(/['"]/g, '').split(',')[0].trim() || 'DM Sans';
}

export function getActiveFontSize(editor: Editor): string {
  const raw = editor.getAttributes('textStyle').fontSize as string | undefined;
  if (raw) {
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return String(Math.round(parsed));
    }
  }
  if (editor.isActive('heading', { level: 1 })) return '26';
  if (editor.isActive('heading', { level: 2 })) return '18';
  if (editor.isActive('heading', { level: 3 })) return '14';
  if (editor.isActive('heading', { level: 4 })) return '12';
  return '11';
}

export function stepFontSize(editor: Editor, delta: number): void {
  const current = parseInt(getActiveFontSize(editor), 10) || 11;
  const next = Math.min(96, Math.max(8, current + delta));
  editor.chain().focus().setFontSize(`${next}pt`).run();
}

export function applyIndent(editor: Editor, direction: 'in' | 'out'): void {
  if (direction === 'in') {
    if (editor.can().sinkListItem('listItem')) {
      editor.chain().focus().sinkListItem('listItem').run();
      return;
    }
    if (editor.can().sinkListItem('taskItem')) {
      editor.chain().focus().sinkListItem('taskItem').run();
      return;
    }
    editor.chain().focus().insertContent('\u00A0\u00A0\u00A0\u00A0').run();
  } else {
    if (editor.can().liftListItem('listItem')) {
      editor.chain().focus().liftListItem('listItem').run();
      return;
    }
    if (editor.can().liftListItem('taskItem')) {
      editor.chain().focus().liftListItem('taskItem').run();
    }
  }
}

export function clearAllFormatting(editor: Editor): void {
  editor.chain().focus().unsetAllMarks().clearNodes().run();
}

export function captureFormat(editor: Editor): FormatPainterState {
  const textStyle = editor.getAttributes('textStyle');
  const highlight = editor.getAttributes('highlight');
  return {
    active: true,
    marks: {
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      strike: editor.isActive('strike'),
      fontFamily: (textStyle.fontFamily as string) || null,
      fontSize: (textStyle.fontSize as string) || null,
      color: (textStyle.color as string) || null,
      highlight: (highlight.color as string) || null,
    },
  };
}

export function applyCapturedFormat(editor: Editor, painter: FormatPainterState): void {
  const { marks } = painter;
  let chain = editor.chain().focus();
  chain = marks.bold ? chain.setBold() : chain.unsetBold();
  chain = marks.italic ? chain.setItalic() : chain.unsetItalic();
  chain = marks.underline ? chain.setUnderline() : chain.unsetUnderline();
  chain = marks.strike ? chain.setStrike() : chain.unsetStrike();
  chain = marks.fontFamily ? chain.setFontFamily(marks.fontFamily) : chain.unsetFontFamily();
  chain = marks.fontSize ? chain.setFontSize(marks.fontSize) : chain.unsetFontSize();
  chain = marks.color ? chain.setColor(marks.color) : chain.unsetColor();
  chain = marks.highlight ? chain.setHighlight({ color: marks.highlight }) : chain.unsetHighlight();
  chain.run();
}

export function transformSelectionCase(
  editor: Editor,
  mode: 'upper' | 'lower' | 'title' | 'sentence',
): boolean {
  const { from, to, empty } = editor.state.selection;
  if (empty) return false;
  const text = editor.state.doc.textBetween(from, to, '\n');
  let next = text;
  if (mode === 'upper') {
    next = text.toUpperCase();
  } else if (mode === 'lower') {
    next = text.toLowerCase();
  } else if (mode === 'title') {
    next = text
      .toLowerCase()
      .replace(/(^|[\s\-–—(])(\p{L})/gu, (_m, p1: string, p2: string) => p1 + p2.toUpperCase());
  } else if (mode === 'sentence') {
    next = text
      .toLowerCase()
      .replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_m, p1: string, p2: string) => p1 + p2.toUpperCase());
  }
  editor.chain().focus().insertContentAt({ from, to }, next).setTextSelection({ from, to: from + next.length }).run();
  return true;
}

export interface HeadingOutlineItem {
  id: string;
  level: number;
  text: string;
  pos: number;
}

export function extractHeadings(editor: Editor): HeadingOutlineItem[] {
  const items: HeadingOutlineItem[] = [];
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'heading') {
      const text = node.textContent.trim();
      if (text) {
        items.push({
          id: `h-${pos}`,
          level: (node.attrs.level as number) || 1,
          text,
          pos,
        });
      }
    }
  });
  return items;
}

export function insertTableOfContents(editor: Editor): boolean {
  const headings = extractHeadings(editor);
  if (headings.length === 0) return false;
  const listItems = headings.map((h) => ({
    type: 'listItem',
    content: [
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `${'  '.repeat(Math.max(0, h.level - 1))}${h.text}`,
            marks: h.level === 1 ? [{ type: 'bold' }] : undefined,
          },
        ],
      },
    ],
  }));
  editor
    .chain()
    .focus()
    .insertContent([
      {
        type: 'callout',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Table of Contents' }],
          },
          {
            type: 'bulletList',
            content: listItems,
          },
        ],
      },
      { type: 'paragraph' },
    ])
    .run();
  return true;
}

export function insertDateStamp(editor: Editor, includeTime = false): void {
  const formatted = includeTime
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date());
  editor.chain().focus().insertContent(formatted).run();
}

export async function pastePlainText(
  editor: Editor,
  onError?: (msg: string) => void,
): Promise<void> {
  try {
    if (!navigator.clipboard?.readText) {
      onError?.('Use Ctrl/Cmd + Shift + V to paste plain text.');
      return;
    }
    const text = await navigator.clipboard.readText();
    if (text) {
      editor.chain().focus().insertContent(text).run();
    }
  } catch {
    onError?.('Clipboard access blocked. Use Ctrl/Cmd + Shift + V.');
  }
}

export async function copySelectionText(
  editor: Editor,
  cut: boolean,
  onSuccess?: (msg: string) => void,
  onError?: (msg: string) => void,
): Promise<void> {
  const { from, to, empty } = editor.state.selection;
  if (empty) return;
  const selectedText = editor.state.doc.textBetween(from, to, '\n');
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(selectedText);
      if (cut) {
        editor.chain().focus().deleteSelection().run();
        onSuccess?.('Cut to clipboard');
      } else {
        onSuccess?.('Copied to clipboard');
      }
    } else {
      onError?.(`Use Ctrl/Cmd + ${cut ? 'X' : 'C'} on your keyboard.`);
    }
  } catch {
    onError?.(`Clipboard access blocked. Use Ctrl/Cmd + ${cut ? 'X' : 'C'}.`);
  }
}
