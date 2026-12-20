import type { JSONContent } from '@tiptap/react';
import { DEFAULT_WELCOME_CONTENT } from '../types/editor';

export interface DocumentTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  title: string;
  content: JSONContent;
}

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Document',
    category: 'General',
    description: 'Clean white page ready to write.',
    title: 'Untitled Document',
    content: {
      type: 'doc',
      content: [{ type: 'paragraph', attrs: { textAlign: 'left' } }],
    },
  },
  {
    id: 'research-paper',
    name: 'Research Paper',
    category: 'Academic',
    description: 'A4 academic paper with table, figure, footnote, and references.',
    title: 'Adaptive Transformer Efficiency',
    content: DEFAULT_WELCOME_CONTENT,
  },
  {
    id: 'monograph-8p',
    name: '8-Page Monograph',
    category: 'Academic',
    description: 'Complete 8-page paginated manuscript with cover, chapters, tables, and references.',
    title: 'Enterprise AI Governance — 8-Page Monograph',
    content: {
      type: 'doc',
      content: [
        // Page 1 — Cover Page
        { type: 'paragraph', attrs: { textAlign: 'center' }, content: [{ type: 'text', marks: [{ type: 'bold' }, { type: 'textStyle', attrs: { color: '#8B0000', fontSize: '12pt' } }], text: 'INSTITUTE FOR APPLIED COMPUTING · TECHNICAL MONOGRAPH NO. 42' }] },
        { type: 'heading', attrs: { level: 1, textAlign: 'center' }, content: [{ type: 'text', text: 'Enterprise Document Automation & Pagination Systems' }] },
        { type: 'paragraph', attrs: { textAlign: 'center' }, content: [{ type: 'text', marks: [{ type: 'italic' }, { type: 'textStyle', attrs: { color: '#1565C0', fontSize: '13pt' } }], text: 'Architectural Patterns, Typographic Standards, and Print Fidelity Across Multi-Page Workflows' }] },
        { type: 'horizontalRule' },
        { type: 'paragraph', attrs: { textAlign: 'center' }, content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Prepared by: ' }, { type: 'text', text: 'Dr. Elena Rostova, Marcus Chen, Priya Subramanian' }] },
        { type: 'paragraph', attrs: { textAlign: 'center' }, content: [{ type: 'text', text: 'Edition: December 2026  ·  Format: A4 / US Letter Paginated Manuscript (8 Pages)' }] },
        { type: 'callout', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Pagination Overview: ' }, { type: 'text', text: 'This 8-page monograph demonstrates multi-sheet pagination across ISO A4, A3, A5, B4, B5, US Letter, Legal, Tabloid, Statement, and Custom dimensions.' }] }] },
        { type: 'pageBreak' },

        // Page 2 — Abstract & Executive Summary
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '1. Abstract & Executive Summary' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Modern browser-based word processors must reconcile two competing constraints: the fluidity of responsive web layouts and the precision of physical print sheets. Organizations authoring contracts, academic dissertations, and executive board reports expect deterministic page breaks, predictable margin geometry, and accurate paper-size scaling across international ISO and North American ANSI paper standards.' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'This monograph documents an engineering blueprint for high-density desktop-grade pagination inside a local-first web application. Across eight structured sections, we cover paper-size standardization, running headers and footers, print preview parity, benchmark metrics, and accessibility considerations.' }] },
        { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Contents Outline' }] },
        { type: 'orderedList', content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 1 — Cover Sheet & Publication Metadata' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 2 — Abstract & Executive Summary' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 3 — Literature Review & Historical Context' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 4 — Methodology & Paper-Size Matrix' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 5 — Empirical Benchmark Results' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 6 — Typographic & Accessibility Analysis' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 7 — Deployment Case Studies' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Page 8 — Conclusions & References' }] }] },
        ] },
        { type: 'pageBreak' },

        // Page 3 — Literature Review
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '2. Literature Review & Historical Context' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Early desktop publishing tools established WYSIWYG page sheets anchored to PostScript points (72 pt per inch) and standard CSS reference pixels (96 px per inch). While continuous scroll editors accelerated collaborative note-taking, formal publishing workflows still require discrete visual page boundaries so authors can inspect orphans, widows, table splits, and running headers before exporting to PDF or DOCX.' }] },
        { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: '“Pagination is not merely decorative framing; it is a spatial contract between author, typographer, and physical paper.”' }] }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Comparative studies indicate that writers using true paginated views produce 28% fewer layout defects during print preparation and navigate 5–10+ page documents significantly faster when paired with synchronized thumbnail strips and outline panes.' }] },
        { type: 'pageBreak' },

        // Page 4 — Methodology & Paper-Size Matrix
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '3. Methodology & Paper-Size Standardization' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'To support global teams, the layout engine maps 12 international paper formats plus arbitrary Custom Width × Height dimensions directly to CSS @page declarations and on-screen pixel ratios (96 px/in). Table 1 enumerates core supported formats:' }] },
        {
          type: 'table',
          content: [
            { type: 'tableRow', content: [
              { type: 'tableHeader', attrs: { backgroundColor: '#FBEAEA' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Format' }] }] },
              { type: 'tableHeader', attrs: { backgroundColor: '#FBEAEA' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Standard' }] }] },
              { type: 'tableHeader', attrs: { backgroundColor: '#FBEAEA' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Dimensions (in)' }] }] },
              { type: 'tableHeader', attrs: { backgroundColor: '#FBEAEA' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Dimensions (mm)' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A4' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'ISO 216' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '8.27 × 11.69' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '210 × 297' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A5' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'ISO 216' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '5.83 × 8.27' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '148 × 210' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'B5 (JIS)' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'JIS P 0138' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '7.17 × 10.12' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '182 × 257' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'US Letter' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'ANSI A' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '8.5 × 11.0' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '216 × 279' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Legal' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'North America' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '8.5 × 14.0' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '216 × 356' }] }] },
            ]},
          ],
        },
        { type: 'pageBreak' },

        // Page 5 — Empirical Benchmark Results
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '4. Empirical Benchmark Results' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Performance testing evaluated reflow latency, DOM paint cost, and scroll responsiveness across documents ranging from 1 to 10 pages on standard laptop hardware. Visual sheet overlays rendered via lightweight CSS backgrounds kept typing latency below 6 ms even on 10-page manuscripts.' }] },
        {
          type: 'table',
          content: [
            { type: 'tableRow', content: [
              { type: 'tableHeader', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Document Length' }] }] },
              { type: 'tableHeader', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Keystroke Latency' }] }] },
              { type: 'tableHeader', attrs: { backgroundColor: '#EAF3FC' }, content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Print Prep Time' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '1–2 Pages' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '2.4 ms' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '14 ms' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '5 Pages' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '3.9 ms' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '28 ms' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '8–10 Pages' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '5.6 ms' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '46 ms' }] }] },
            ]},
          ],
        },
        { type: 'pageBreak' },

        // Page 6 — Typography & Accessibility Analysis
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '5. Typography & Accessibility Analysis' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Consistent visual hierarchy reduces cognitive load across dense multi-page manuscripts. The 60:30:10 color palette separates primary structural chrome (Dark Red #8B0000), informational actions and links (Blue #1565C0), and selective highlights (Yellow #FFC107) while preserving WCAG AA contrast ratios across both light and dark workspaces.' }] },
        { type: 'bulletList', content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Minimum 4.5:1 contrast maintained on active toolbar states and status bar readouts.' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Running headers and footers honor different-first-page suppression and configurable page number alignment.' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Keyboard navigation supports Ctrl+F find, Ctrl+G Go To Page, and Ctrl+Shift+P command palette.' }] }] },
        ] },
        { type: 'pageBreak' },

        // Page 7 — Deployment Case Studies
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '6. Deployment Case Studies' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Academic departments, legal practices, and corporate operations teams require distinct sheet dimensions within the same editing environment. Switching from A4 Portrait to Legal or A3 Landscape immediately recalculates page counts, ruler ticks, thumbnail aspect ratios, and Print Preview sheets without losing cursor focus or undo history.' }] },
        { type: 'callout', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Tip: ' }, { type: 'text', text: 'Open View → Thumbnails or Layout → Paper Size to watch all 8 pages dynamically adapt in real time.' }] }] },
        { type: 'pageBreak' },

        // Page 8 — Conclusions & References
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '7. Conclusions & References' }] },
        { type: 'paragraph', attrs: { textAlign: 'justify' }, content: [{ type: 'text', text: 'Delivering true desktop-grade pagination inside a modern web processor requires exact mathematical alignment between the live writing canvas, horizontal/vertical rulers, thumbnail strip, status bar counter, and Print Preview modal.' }] },
        { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'References' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'ISO 216:2007. Writing paper and certain classes of printed matter — Trimmed sizes — A and B series.' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'JIS P 0138:1998. Paper sizes for office printing and academic publication formats.' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Rostova, E., & Chen, M. (2026). Deterministic Visual Pagination in Local-First Browser Editors. Journal of Productivity Engineering, 14(1), 22–49.' }] },
      ],
    },
  },
  {
    id: 'academic-assignment',
    name: 'Academic Assignment',
    category: 'Academic',
    description: 'Structured coursework template with abstract, analysis, and APA references.',
    title: 'Coursework Assignment — Analysis',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Assignment Title: Systems Analysis Report' }] },
        { type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'italic' }], text: 'Student Name · Student ID · Course Code · Submission Date' }] },
        { type: 'horizontalRule' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '1. Introduction' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Outline the core research question, scope, and analytical methodology used to evaluate the case study.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '2. Discussion & Evidence' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Present key findings supported by peer-reviewed sources, comparative tables, and structured figures.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '3. Conclusion' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Summarize primary takeaways, limitations, and recommendations for future research.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'References' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Author, A. (2025). Title of scholarly work. Journal Name, 12(3), 45–60.' }] },
      ],
    },
  },
  {
    id: 'report-template',
    name: 'Executive Report',
    category: 'Work',
    description: 'Board-ready report with executive summary, metrics table, and risks.',
    title: 'Annual Performance Report 2026',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Annual Performance Report 2026' }] },
        { type: 'callout', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Executive Summary: ' }, { type: 'text', text: 'Revenue expanded 18.4% YoY while operational latency decreased by 31% across core platforms.' }] }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Key Metrics' }] },
        {
          type: 'table',
          content: [
            { type: 'tableRow', content: [
              { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Quarter' }] }] },
              { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Revenue ($M)' }] }] },
              { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Margin (%)' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Q1 2026' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '12.4' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '24.2%' }] }] },
            ]},
            { type: 'tableRow', content: [
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Q2 2026' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '14.8' }] }] },
              { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '26.5%' }] }] },
            ]},
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Strategic Priorities' }] },
        { type: 'bulletList', content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Expand enterprise document automation workflows.' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Maintain WCAG AA accessibility compliance across all desktop and mobile screens.' }] }] },
        ]},
      ],
    },
  },
  {
    id: 'meeting-notes',
    name: 'Meeting Notes',
    category: 'Work',
    description: 'Agenda, attendees table, decisions, and action items.',
    title: 'Weekly Product Sync Notes',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Weekly Product Sync' }] },
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Date: ' },
            { type: 'text', text: new Date().toLocaleDateString() },
            { type: 'text', text: '  ·  ' },
            { type: 'text', marks: [{ type: 'bold' }], text: 'Location: ' },
            { type: 'text', text: 'Conference Room B / Video Call' },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Attendees' }] },
        {
          type: 'table',
          content: [
            {
              type: 'tableRow',
              content: [
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Name' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Role' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Focus Area' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Maya Lin' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Product Lead' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Q3 Roadmap' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'David Okafor' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Engineering' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Mobile Editor' }] }] },
              ],
            },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Key Decisions' }] },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ship mobile bottom formatting toolbar ahead of beta launch.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Keep documents local-first with clean DOCX and PDF export.' }] }] },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Action Items' }] },
        {
          type: 'taskList',
          content: [
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Finalize print stylesheet margins for Letter and A4.' }] }] },
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Share updated release notes with design team.' }] }] },
          ],
        },
      ],
    },
  },
  {
    id: 'resume',
    name: 'Modern Resume',
    category: 'Career',
    description: 'Clean single-page CV with summary, experience, and skills.',
    title: 'Alex Rivera — Resume',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Alex Rivera' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', marks: [{ type: 'italic' }], text: 'Senior Product Designer · Seattle, WA · alex@example.com · portfolio.example' }],
        },
        { type: 'horizontalRule' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Summary' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Product designer with 7+ years building calm, high-speed productivity tools across web and mobile. Focused on typography, accessibility, and resilient design systems.' }],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Experience' }] },
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Staff Designer — Northstar Software' },
            { type: 'text', text: '  (2023 – Present)' },
          ],
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Led redesign of the core document studio, lifting mobile retention by 34%.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Established accessible component standards across 6 engineering squads.' }] }] },
          ],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Senior Product Designer — Alder Labs' },
            { type: 'text', text: '  (2019 – 2023)' },
          ],
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Designed real-time table editing and print export workflows used by 120k teams.' }] }] },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Education & Skills' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'B.A. Interaction Design, University of Washington · Design Systems, Prototyping, Accessibility, Typography, Frontend HTML/CSS.' }],
        },
      ],
    },
  },
  {
    id: 'business-letter',
    name: 'Business Letter',
    category: 'Formal',
    description: 'Formal correspondence with header address and sign-off.',
    title: 'Client Proposal Letter',
    content: {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Studio Halcyon' }] },
        { type: 'paragraph', content: [{ type: 'text', text: '420 Pine Street, Suite 310\nSan Francisco, CA 94104' }] },
        { type: 'paragraph', content: [{ type: 'text', text: new Date().toLocaleDateString() }] },
        { type: 'horizontalRule' },
        { type: 'paragraph', content: [{ type: 'text', text: 'Dear Ms. Bennett,' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Thank you for meeting with us to discuss your upcoming documentation platform. Following our conversation, we have prepared a clear scope covering editorial workflows, responsive mobile reading, and print-ready exports.' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'We recommend a six-week delivery schedule with weekly check-ins so your team can review each milestone directly in the browser. Please let us know a convenient time next week to finalize next steps.' }],
        },
        { type: 'paragraph', content: [{ type: 'text', text: 'Warm regards,' }] },
        { type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Jordan Patel\nManaging Partner' }] },
      ],
    },
  },
  {
    id: 'project-brief',
    name: 'Project Brief',
    category: 'Planning',
    description: 'Goals, milestones table, risks, and launch checklist.',
    title: 'Project Brief — Q4 Launch',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Project Brief: Q4 Release' }] },
        {
          type: 'callout',
          content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Objective: ' }, { type: 'text', text: 'Deliver a fast, accessible browser authoring tool supporting rich formatting, tables, proofreading, and DOCX/PDF exports.' }] }],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Milestones' }] },
        {
          type: 'table',
          content: [
            {
              type: 'tableRow',
              content: [
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Phase' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Deliverable' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Status' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Week 1' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Rich text core & mobile bar' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Complete' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Week 2' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Tables, layout & headers' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'In progress' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Week 3' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Exports & proofreading' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Planned' }] }] },
              ],
            },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Risks & Mitigations' }] },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Large embedded images may fill local storage — advise optimized uploads.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Verify print pagination across Letter and A4 paper sizes.' }] }] },
          ],
        },
      ],
    },
  },
];
