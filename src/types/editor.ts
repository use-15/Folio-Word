import type { JSONContent } from '@tiptap/react';

export type RibbonTab = 'home' | 'insert' | 'layout' | 'review' | 'view';
export type LeftDrawerTab = 'documents' | 'templates' | 'outline' | 'history';
export type RightDrawerTab = 'proofread' | 'dictionary' | 'comments';

export type PaperSizeId = 'letter' | 'a4' | 'legal' | 'tabloid' | 'executive';

export type CitationStyle = 'APA' | 'MLA' | 'Chicago';

export interface StyleOverride {
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  fontWeight?: string;
  lineHeight?: string;
}

export interface DocumentFootnote {
  id: string;
  number: number;
  text: string;
}

export interface CitationItem {
  id: string;
  authors: string;
  year: string;
  title: string;
  source: string;
  url?: string;
}

export interface PageSetup {
  size: PaperSizeId;
  widthIn: number;
  heightIn: number;
  orientation: 'portrait' | 'landscape';
  marginsIn: { top: number; right: number; bottom: number; left: number };
  columns: 1 | 2 | 3;
  columnGapIn: number;
  backgroundColor: string;
  fontFamily?: string;
  pageBorder: boolean;
  showLineNumbers?: boolean;
  styleOverrides?: Partial<Record<'p' | 'h1' | 'h2' | 'h3' | 'h4', StyleOverride>>;
  watermark: {
    enabled: boolean;
    text: string;
    opacity: number;
    angle: number;
  };
}

export interface HeaderFooterConfig {
  enabled: boolean;
  differentFirstPage: boolean;
  headerText: string;
  footerText: string;
  showPageNumbers: boolean;
  pageNumberFormat: 'page' | 'pageOfTotal';
  pageNumberPosition: 'left' | 'center' | 'right';
}

export interface CommentReply {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

export interface DocumentComment {
  id: string;
  author: string;
  quote: string;
  text: string;
  resolved: boolean;
  createdAt: number;
  replies: CommentReply[];
}

export interface DocumentSnapshot {
  id: string;
  label: string;
  content: JSONContent;
  title: string;
  createdAt: number;
  wordCount: number;
}

export interface DocumentMetadata {
  author: string;
  language: string;
  starred: boolean;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface FolioDocument {
  id: string;
  title: string;
  content: JSONContent;
  pageSetup: PageSetup;
  headerFooter: HeaderFooterConfig;
  comments: DocumentComment[];
  footnotes?: DocumentFootnote[];
  citations?: CitationItem[];
  citationStyle?: CitationStyle;
  metadata: DocumentMetadata;
  // Backwards compatibility for Phase 1 stored docs
  createdAt: number;
  updatedAt: number;
}

export interface EditorPreferences {
  activeTab: RibbonTab;
  zoom: number;
  viewMode: 'page' | 'web';
  spellCheckEnabled: boolean;
  showRuler: boolean;
  showFormattingMarks: boolean;
  smartTypography: boolean;
  darkMode: boolean;
  ribbonCollapsed: boolean;
  showThumbnails?: boolean;
  trackChanges?: boolean;
  recentFonts: string[];
  language: string;
  customDictionary: string[];
  ignoredWords: string[];
}

export interface DocumentStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingMinutes: number;
  speakingMinutes: number;
  readingGrade: string;
  estimatedPages: number;
}

export interface FormatPainterState {
  active: boolean;
  marks: {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strike: boolean;
    fontFamily: string | null;
    fontSize: string | null;
    color: string | null;
    highlight: string | null;
  };
}

export interface FontOption {
  label: string;
  value: string;
  category: 'Sans' | 'Serif' | 'Mono';
}

export interface StyleOption {
  id: 'paragraph' | 'h1' | 'h2' | 'h3' | 'h4' | 'blockquote' | 'callout';
  label: string;
  shortLabel: string;
  hint: string;
  previewClass: string;
}

export interface PaperSizeSpec {
  id: PaperSizeId;
  label: string;
  dims: string;
  widthIn: number;
  heightIn: number;
}

export interface MarginPreset {
  id: string;
  label: string;
  margins: { top: number; right: number; bottom: number; left: number };
  summary: string;
}

export interface ThemePreset {
  id: string;
  label: string;
  description: string;
  fontFamily: string;
  headingColor: string;
  bodyColor: string;
  pageBg: string;
}

export const PAPER_SIZES: PaperSizeSpec[] = [
  { id: 'letter', label: 'US Letter', dims: '8.5 × 11 in', widthIn: 8.5, heightIn: 11 },
  { id: 'a4', label: 'A4', dims: '8.27 × 11.69 in', widthIn: 8.27, heightIn: 11.69 },
  { id: 'legal', label: 'Legal', dims: '8.5 × 14 in', widthIn: 8.5, heightIn: 14 },
  { id: 'tabloid', label: 'Tabloid', dims: '11 × 17 in', widthIn: 11, heightIn: 17 },
  { id: 'executive', label: 'Executive', dims: '7.25 × 10.5 in', widthIn: 7.25, heightIn: 10.5 },
];

export const MARGIN_PRESETS: MarginPreset[] = [
  { id: 'normal', label: 'Normal', margins: { top: 0.75, right: 0.75, bottom: 0.75, left: 0.75 }, summary: '0.75" all' },
  { id: 'standard', label: 'Classic 1"', margins: { top: 1, right: 1, bottom: 1, left: 1 }, summary: '1.0" all' },
  { id: 'narrow', label: 'Narrow', margins: { top: 0.5, right: 0.5, bottom: 0.5, left: 0.5 }, summary: '0.5" all' },
  { id: 'moderate', label: 'Moderate', margins: { top: 0.85, right: 0.65, bottom: 0.85, left: 0.65 }, summary: '0.85" / 0.65"' },
  { id: 'wide', label: 'Wide', margins: { top: 1, right: 1.5, bottom: 1, left: 1.5 }, summary: '1.0" / 1.5"' },
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'swiss-studio',
    label: 'Swiss Studio',
    description: 'Clean neutral sans-serif',
    fontFamily: '"DM Sans", system-ui, sans-serif',
    headingColor: '#0f141e',
    bodyColor: '#141821',
    pageBg: '#ffffff',
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Print',
    description: 'Warm literary serif feel',
    fontFamily: '"Lora", Georgia, serif',
    headingColor: '#1c1917',
    bodyColor: '#292524',
    pageBg: '#fffdf9',
  },
  {
    id: 'academic-paper',
    label: 'Academic Serif',
    description: 'Crisp classic journal serif',
    fontFamily: '"Source Serif 4", Georgia, serif',
    headingColor: '#0f172a',
    bodyColor: '#1e293b',
    pageBg: '#ffffff',
  },
  {
    id: 'technical-mono',
    label: 'Technical Spec',
    description: 'Structured precision doc',
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    headingColor: '#1e3a8a',
    bodyColor: '#1e293b',
    pageBg: '#ffffff',
  },
];

export const LINE_SPACING_PRESETS = [
  { label: 'Single (1.0)', value: '1.15' },
  { label: 'Compact (1.25)', value: '1.25' },
  { label: 'Normal (1.5)', value: '1.55' },
  { label: 'Relaxed (1.75)', value: '1.75' },
  { label: 'Double (2.0)', value: '2.0' },
  { label: 'Spacious (2.5)', value: '2.5' },
];

export const LANGUAGE_OPTIONS = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'it', label: 'Italian' },
  { code: 'ja', label: 'Japanese' },
];

export const DEFAULT_PAGE_SETUP: PageSetup = {
  size: 'letter',
  widthIn: 8.5,
  heightIn: 11,
  orientation: 'portrait',
  marginsIn: { top: 0.75, right: 0.75, bottom: 0.75, left: 0.75 },
  columns: 1,
  columnGapIn: 0.35,
  backgroundColor: '#ffffff',
  pageBorder: false,
  watermark: {
    enabled: false,
    text: 'DRAFT',
    opacity: 0.1,
    angle: -35,
  },
};

export const DEFAULT_HEADER_FOOTER: HeaderFooterConfig = {
  enabled: false,
  differentFirstPage: false,
  headerText: '',
  footerText: '',
  showPageNumbers: true,
  pageNumberFormat: 'pageOfTotal',
  pageNumberPosition: 'right',
};

export const FONT_OPTIONS: FontOption[] = [
  { label: 'DM Sans', value: '"DM Sans", system-ui, sans-serif', category: 'Sans' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif', category: 'Sans' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif', category: 'Sans' },
  { label: 'Lora', value: '"Lora", Georgia, serif', category: 'Serif' },
  { label: 'Source Serif 4', value: '"Source Serif 4", Georgia, serif', category: 'Serif' },
  { label: 'Georgia', value: 'Georgia, serif', category: 'Serif' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif', category: 'Serif' },
  { label: 'JetBrains Mono', value: '"JetBrains Mono", ui-monospace, monospace', category: 'Mono' },
];

export const FONT_SIZE_PRESETS = [
  '8', '9', '10', '11', '12', '14', '16', '18', '20', '24', '28', '32', '36', '48', '64', '72',
];

export const ZOOM_PRESETS = [0.5, 0.75, 0.9, 1, 1.15, 1.25, 1.5, 1.75, 2];

export const STYLE_OPTIONS: StyleOption[] = [
  { id: 'paragraph', label: 'Normal text', shortLabel: 'Normal', hint: 'Body', previewClass: 'text-sm font-normal' },
  { id: 'h1', label: 'Title / Heading 1', shortLabel: 'Heading 1', hint: 'Ctrl+Alt+1', previewClass: 'text-xl font-bold tracking-tight' },
  { id: 'h2', label: 'Heading 2', shortLabel: 'Heading 2', hint: 'Ctrl+Alt+2', previewClass: 'text-base font-semibold' },
  { id: 'h3', label: 'Heading 3', shortLabel: 'Heading 3', hint: 'Ctrl+Alt+3', previewClass: 'text-sm font-semibold text-[#1f2633]' },
  { id: 'h4', label: 'Heading 4', shortLabel: 'Heading 4', hint: 'Ctrl+Alt+4', previewClass: 'text-xs font-semibold text-[#374151]' },
  { id: 'blockquote', label: 'Quote block', shortLabel: 'Quote', hint: 'Editorial', previewClass: 'text-sm italic text-[#5c6475]' },
  { id: 'callout', label: 'Callout box', shortLabel: 'Callout', hint: 'Note panel', previewClass: 'text-xs font-medium text-[#1d4ed8]' },
];

export const TEXT_COLOR_SWATCHES = [
  '#141821', '#374151', '#5C6475', '#9CA3AF', '#FFFFFF',
  '#DC2626', '#EA580C', '#D97706', '#65A30D', '#15803D',
  '#0D9488', '#0284C7', '#1D4ED8', '#4F46E5', '#7C3AED',
  '#BE185D', '#7F1D1D', '#78350F', '#14532D', '#1E3A8A',
];

export const HIGHLIGHT_COLOR_SWATCHES = [
  '#FEF08A', '#FDE68A', '#FED7AA', '#FECACA', '#FBCFE8',
  '#E9D5FF', '#C7D2FE', '#BFDBFE', '#BAE6FD', '#99F6E4',
  '#BBF7D0', '#D9F99D', '#E5E7EB', '#F3F4F6', '#FFFBEB',
];

export const CELL_SHADING_SWATCHES = [
  '#FFFFFF', '#F8F9FB', '#F4F5F7', '#EFF4FF', '#ECFDF5',
  '#FFFBEB', '#FEF2F2', '#F5F3FF', '#E2E5EB', '#DBEAFE',
];

export const PAGE_BG_SWATCHES = [
  { label: 'Crisp White', hex: '#ffffff' },
  { label: 'Warm Paper', hex: '#fffdf9' },
  { label: 'Cool Mist', hex: '#f8fafc' },
  { label: 'Ivory', hex: '#faf7f0' },
  { label: 'Soft Slate', hex: '#f1f5f9' },
];

export const SYMBOL_CATEGORIES: { name: string; symbols: string[] }[] = [
  {
    name: 'Punctuation & Symbols',
    symbols: ['©', '®', '™', '§', '¶', '•', '·', '—', '–', '…', '«', '»', '“', '”', '‘', '’', '†', '‡', '°', '‰'],
  },
  {
    name: 'Currency',
    symbols: ['$', '€', '£', '¥', '¢', '₹', '₩', '₽', 'CHF', '₪', '₱', '₿'],
  },
  {
    name: 'Math & Logic',
    symbols: ['±', '×', '÷', '≠', '≈', '≤', '≥', '∞', '√', '∑', '∏', '∫', '∂', '∆', '∈', '∉', '∅', '∀', '∃', 'π'],
  },
  {
    name: 'Arrows',
    symbols: ['←', '→', '↑', '↓', '↔', '↕', '⇐', '⇒', '⇔', '↵', '↗', '↘', '↙', '↖'],
  },
  {
    name: 'Greek',
    symbols: ['α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'π', 'ρ', 'σ', 'φ', 'ω', 'Ω', 'Δ', 'Σ', 'Θ', 'Λ'],
  },
  {
    name: 'Checkmarks & Icons',
    symbols: ['✓', '✔', '✕', '✗', '★', '☆', '◆', '◇', '■', '□', '●', '○', '▲', '△', '☎', '✉'],
  },
];

export const DEFAULT_WELCOME_CONTENT: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1, textAlign: 'left' },
      content: [{ type: 'text', text: 'Folio Complete Writing Studio' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [
        {
          type: 'text',
          text: 'Every milestone from blueprint.md is live—combining desktop-grade formatting, tables, headers & footers, proofreading with a custom dictionary, version history, and real multi-format exports on both desktop and mobile screens.',
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: 'Key Capabilities Overview' }],
    },
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#f4f5f7' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Tab / Area' }] }],
            },
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#f4f5f7' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'What You Can Do' }] }],
            },
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#f4f5f7' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Shortcut / Access' }] }],
            },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Home & Insert' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Format Painter, line spacing, case transform, checklists, resizable tables, images, links, callouts, symbols, TOC, and page breaks.' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Top ribbon or mobile Aa' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Layout & View' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Paper sizes, orientation, margins, multi-column text, watermarks, headers/footers with page numbers, ruler, Focus mode.' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Layout / View tabs' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Review & Library' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Find & Replace, Proofread scanner, Custom Dictionary, Comments, Document Outline, Templates, Version History.' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ctrl+F / Side drawers' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Export & Import' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Export real Microsoft Word (.docx), Print-ready PDF, standalone HTML, Markdown (.md), and Plain Text. Import .html, .md, .txt.' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Export menu / Ctrl+P' }] }] },
          ],
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 3, textAlign: 'left' },
      content: [{ type: 'text', text: 'Quick Checklist to Try' }],
    },
    {
      type: 'taskList',
      content: [
        {
          type: 'taskItem',
          attrs: { checked: true },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Click inside the table above to reveal the contextual Table toolbar.' }] }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Open the Documents drawer to browse starter templates or save a snapshot.' }] }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Run Proofread & add custom words to your personal dictionary.' }] }],
        },
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Export this document as a real .docx Word file or open Print Preview.' }] }],
        },
      ],
    },
    {
      type: 'callout',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Tip: ' },
            { type: 'text', text: 'All documents, snapshots, comments, and custom dictionary terms stay stored privately in your browser. Press Ctrl/Cmd + / anytime for the keyboard shortcuts reference.' },
          ],
        },
      ],
    },
  ],
};
