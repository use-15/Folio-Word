import type { JSONContent } from '@tiptap/react';

export type RibbonTab =
  | 'home'
  | 'insert'
  | 'draw'
  | 'design'
  | 'layout'
  | 'references'
  | 'mailings'
  | 'review'
  | 'view'
  | 'help'
  | 'tableDesign'
  | 'tableLayout'
  | 'pictureFormat'
  | 'chartDesign'
  | 'equation'
  | 'headerFooter';

export type LeftDrawerTab = 'documents' | 'templates' | 'outline' | 'history' | 'pages' | 'search';
export type RightDrawerTab = 'proofread' | 'dictionary' | 'comments' | 'properties' | 'help' | 'thesaurus' | 'selection';

export type PaperSizeId =
  | 'a4'
  | 'a3'
  | 'a5'
  | 'a6'
  | 'b4'
  | 'b5'
  | 'letter'
  | 'legal'
  | 'tabloid'
  | 'executive'
  | 'statement'
  | 'envelope10'
  | 'custom';
export type DocViewMode = 'read' | 'print' | 'web' | 'outline' | 'draft';
export type MarkupMode = 'all' | 'simple' | 'none' | 'original';

export type CitationStyle = 'APA' | 'MLA' | 'Chicago' | 'IEEE' | 'Harvard';

export interface MailMergeRecipient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  city: string;
  title: string;
}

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
  docViewMode?: DocViewMode;
  pageMovement?: 'vertical' | 'sideToSide';
  spellCheckEnabled: boolean;
  showRuler: boolean;
  showGridlines?: boolean;
  showFormattingMarks: boolean;
  smartTypography: boolean;
  autoSave?: boolean;
  darkMode: boolean;
  ribbonCollapsed: boolean;
  showThumbnails?: boolean;
  trackChanges?: boolean;
  markupMode?: MarkupMode;
  restrictEditing?: boolean;
  recentFonts: string[];
  language: string;
  customDictionary: string[];
  ignoredWords: string[];
  qatItems?: string[];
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
  category?: 'ISO' | 'North America' | 'Envelope' | 'JIS';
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
  { id: 'a4', label: 'A4', dims: '210 × 297 mm · 8.27 × 11.69 in', category: 'ISO', widthIn: 8.27, heightIn: 11.69 },
  { id: 'a3', label: 'A3', dims: '297 × 420 mm · 11.69 × 16.54 in', category: 'ISO', widthIn: 11.69, heightIn: 16.54 },
  { id: 'a5', label: 'A5', dims: '148 × 210 mm · 5.83 × 8.27 in', category: 'ISO', widthIn: 5.83, heightIn: 8.27 },
  { id: 'a6', label: 'A6', dims: '105 × 148 mm · 4.13 × 5.83 in', category: 'ISO', widthIn: 4.13, heightIn: 5.83 },
  { id: 'b4', label: 'B4 (JIS)', dims: '257 × 364 mm · 10.12 × 14.33 in', category: 'JIS', widthIn: 10.12, heightIn: 14.33 },
  { id: 'b5', label: 'B5 (JIS)', dims: '182 × 257 mm · 7.17 × 10.12 in', category: 'JIS', widthIn: 7.17, heightIn: 10.12 },
  { id: 'letter', label: 'US Letter', dims: '8.5 × 11 in · 216 × 279 mm', category: 'North America', widthIn: 8.5, heightIn: 11 },
  { id: 'legal', label: 'Legal', dims: '8.5 × 14 in · 216 × 356 mm', category: 'North America', widthIn: 8.5, heightIn: 14 },
  { id: 'tabloid', label: 'Tabloid / Ledger', dims: '11 × 17 in · 279 × 432 mm', category: 'North America', widthIn: 11, heightIn: 17 },
  { id: 'executive', label: 'Executive', dims: '7.25 × 10.5 in · 184 × 267 mm', category: 'North America', widthIn: 7.25, heightIn: 10.5 },
  { id: 'statement', label: 'Statement', dims: '5.5 × 8.5 in · 140 × 216 mm', category: 'North America', widthIn: 5.5, heightIn: 8.5 },
  { id: 'envelope10', label: 'Envelope #10', dims: '4.125 × 9.5 in · 105 × 241 mm', category: 'Envelope', widthIn: 4.125, heightIn: 9.5 },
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
    id: 'crimson-academic',
    label: 'Word Crimson',
    description: 'Dark red headings, crisp sans body',
    fontFamily: 'Arial, "DM Sans", system-ui, sans-serif',
    headingColor: '#8B0000',
    bodyColor: '#252525',
    pageBg: '#ffffff',
  },
  {
    id: 'oxford-blue',
    label: 'Oxford Blue',
    description: 'Royal blue accents & journal serif',
    fontFamily: '"Source Serif 4", Georgia, serif',
    headingColor: '#0D3B66',
    bodyColor: '#252525',
    pageBg: '#ffffff',
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Print',
    description: 'Warm literary serif on soft paper',
    fontFamily: '"Lora", Georgia, serif',
    headingColor: '#650000',
    bodyColor: '#252525',
    pageBg: '#fffdf9',
  },
  {
    id: 'modern-minimal',
    label: 'Modern Neutral',
    description: 'Balanced sans for executive reports',
    fontFamily: '"Inter", Arial, system-ui, sans-serif',
    headingColor: '#1565C0',
    bodyColor: '#252525',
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
  size: 'a4',
  widthIn: 8.27,
  heightIn: 11.69,
  orientation: 'portrait',
  marginsIn: { top: 0.79, right: 0.79, bottom: 0.79, left: 0.79 },
  columns: 1,
  columnGapIn: 0.35,
  backgroundColor: '#ffffff',
  pageBorder: false,
  watermark: {
    enabled: false,
    text: 'CONFIDENTIAL',
    opacity: 0.09,
    angle: -35,
  },
};

export const DEFAULT_HEADER_FOOTER: HeaderFooterConfig = {
  enabled: true,
  differentFirstPage: false,
  headerText: 'Adaptive Transformer Architectures — Research Manuscript (2026)',
  footerText: 'Journal of Applied Computational Linguistics',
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
      content: [{ type: 'text', text: 'Adaptive Transformer Efficiency in Enterprise Language Processing' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [
        {
          type: 'text',
          marks: [{ type: 'italic' }, { type: 'textStyle', attrs: { color: '#1565C0' } }],
          text: 'A Longitudinal Empirical Benchmark Across Model Scales (2022–2026)',
        },
      ],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [
        { type: 'text', marks: [{ type: 'bold' }], text: 'Authors: ' },
        { type: 'text', text: 'Dr. Elena Rostova, Marcus Chen, & Priya Subramanian  ·  Department of Computer Science  ·  ' },
        { type: 'text', marks: [{ type: 'link', attrs: { href: 'https://example.org/preprint' } }], text: 'DOI: 10.1000/jacl.2026.0148' },
      ],
    },
    { type: 'horizontalRule' },
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: '1. Abstract & Motivation' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'justify' },
      content: [
        {
          type: 'text',
          text: 'Modern transformer architectures have achieved substantial accuracy gains across document summarization, citation verification, and multilingual translation. However, inference latency and compute cost remain primary constraints for desktop-class productivity deployments. This paper evaluates structured pruning, dynamic quantization, and sparse attention routing across four model generations spanning 0.1B to 1,000B parameters.',
        },
        {
          type: 'footnoteRef',
          attrs: { id: 'fn-default-1', number: 1 },
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: '2. Research Objectives' }],
    },
    {
      type: 'orderedList',
      content: [
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Quantify accuracy-to-latency Pareto frontiers across compact and frontier-scale encoders.' }] }],
        },
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Evaluate memory footprint improvements under 4-bit mixed-precision decoding on local hardware.' }] }],
        },
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Provide reproducible citation-backed benchmarks suitable for academic review and publication.' }] }],
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: '3. Comparative Benchmark Results' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [
        {
          type: 'text',
          text: 'Table 1 summarizes mean task accuracy, median latency, and peak VRAM consumption across five representative evaluation suites:',
        },
      ],
    },
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#FBEAEA' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }, { type: 'textStyle', attrs: { color: '#8B0000' } }], text: 'Model Generation' }] }],
            },
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#FBEAEA' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }, { type: 'textStyle', attrs: { color: '#8B0000' } }], text: 'Parameters' }] }],
            },
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#FBEAEA' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }, { type: 'textStyle', attrs: { color: '#8B0000' } }], text: 'Accuracy (%)' }] }],
            },
            {
              type: 'tableHeader',
              attrs: { backgroundColor: '#FBEAEA' },
              content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }, { type: 'textStyle', attrs: { color: '#8B0000' } }], text: 'Latency (ms)' }] }],
            },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Baseline 2022' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '10B' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '85.9%' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '14.2 ms' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', attrs: { backgroundColor: '#F8F9FB' }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Sparse 2023' }] }] },
            { type: 'tableCell', attrs: { backgroundColor: '#F8F9FB' }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '10B' }] }] },
            { type: 'tableCell', attrs: { backgroundColor: '#F8F9FB' }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '88.1%' }] }] },
            { type: 'tableCell', attrs: { backgroundColor: '#F8F9FB' }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '29.8 ms' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Adaptive 2024' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '100B' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '91.0%' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '74.5 ms' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Projected 2026' }] }] },
            { type: 'tableCell', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: '100B' }] }] },
            { type: 'tableCell', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: '92.6%' }] }] },
            { type: 'tableCell', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: '198.0 ms' }] }] },
          ],
        },
      ],
    },
    {
      type: 'image',
      attrs: {
        src: '/src/assets/images/academic_study_figure_1797751019743.jpg',
        alt: 'NLP Transformer Accuracy and Latency vs Model Size (2022–2026)',
        caption: 'Figure 1: Comparative NLP Transformer accuracy and inference latency across model scales (2022–2026).',
        width: '92%',
        align: 'center',
      },
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'center' },
      content: [
        {
          type: 'text',
          marks: [{ type: 'italic' }, { type: 'textStyle', attrs: { color: '#666666', fontSize: '9.5pt' } }],
          text: 'Figure 1: Comparative NLP Transformer accuracy and inference latency across model scales (2022–2026).',
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: '4. Key Findings' }],
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Models in the 10B–100B regime deliver the highest accuracy per watt for editorial document pipelines.' }] }],
        },
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Adaptive quantization preserves 99.1% of full-precision accuracy while lowering host memory usage by 42%.' }] }],
        },
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Click this figure or table anytime to reveal the contextual Picture Format, Table Design, and Table Layout ribbon tabs.' }] }],
        },
      ],
    },
    {
      type: 'callout',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Editorial Note: ' },
            { type: 'text', text: 'Use the Review tab to toggle Track Changes, add threaded comments, or launch Read Aloud. Switch to Draw to annotate directly over this A4 sheet.' },
          ],
        },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: '5. References' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [{ type: 'text', text: 'Rostova, E., & Chen, M. (2025). Sparse Attention Routing for High-Density Document Processing. Journal of Applied Computational Linguistics, 18(2), 114–138.' }],
    },
    {
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [{ type: 'text', text: 'Subramanian, P. (2024). Mixed-Precision Quantization Benchmarks in Academic Publishing Workflows. Proceedings of ACL Systems Track, 44–59.' }],
    },
  ],
};
