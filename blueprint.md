# Folio — Complete Word Processor Blueprint

> **Product Scope**: A modern hybrid word processor combining Microsoft Word's document layout precision (tables, headers/footers, margins, page breaks, real `.docx` export) with Google Docs' clean speed and clarity (instant editing, outline navigation, commenting, distraction-free workspace).
> **Architecture Posture**: Local-first browser storage (`localStorage` + `IndexedDB` adapter ready for future cloud sync), ProseMirror/Tiptap structured document engine, native browser spellcheck with a custom dictionary review panel, and client-side multi-format export (`.docx`, Print-ready PDF, `.html`, `.md`, `.txt`).

---

## 1. Design System & Workspace Layout

### Aesthetic Direction
- **Style**: Modern hybrid compact studio — calm Swiss editorial precision, single-elevation paper-on-desk framing, crisp hairline borders, unboxed typographic metadata (`142 words · Page 1 of 1`), zero visual clutter.
- **Color Palette (60-30-10)**:
  - **Desk Canvas (`--background`)**: `#F4F5F7`
  - **Paper & Toolbars (`--surface`)**: `#FFFFFF`
  - **Hairlines (`--border`)**: `#E2E5EB`
  - **Primary Ink (`--foreground`)**: `#141821`
  - **Muted Ink (`--muted`)**: `#5C6475`
  - **Accent (`--primary`)**: `#1D4ED8` (cobalt ink blue) / soft active fill `#EFF4FF`
  - **Semantic Review Tokens**: Spelling `#DC2626` · Warning/Style `#B45309` · Saved `#15803D`
- **Typography**:
  - **UI Chrome & Menus**: `Plus Jakarta Sans` (400 / 600)
  - **Default Document Body**: `DM Sans` (11pt / 15px, 1.5 line height)
  - **Selectable Document Fonts**: `DM Sans`, `Plus Jakarta Sans`, `Lora`, `Source Serif 4`, `Georgia`, `Times New Roman`, `Arial`, `Courier New`, `JetBrains Mono`
  - **Rulers, Zoom & Counters**: `JetBrains Mono` (`tabular-nums`)

### Workspace Wireframe

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Folio   [Untitled Document            ]          Saved locally · Export · ⋯│
├────────────────────────────────────────────────────────────────────────────┤
│ Home | Insert | Layout | References | Review | View                        │
│ [↶ ↷] [Normal ▾] [DM Sans ▾] [11 ▾] [B I U S x₂ x²] [A▾ 🖍▾] [≡ ⋮≡ 1≡] [⌫]│
├───────────────┬──────────────────────────────────────────┬─────────────────┤
│ Left Drawer   │         Horizontal Ruler (in / cm)       │ Right Drawer    │
│ (Collapsible) │  ┌────────────────────────────────────┐  │ (Collapsible)   │
│               │  │         Header Edit Region         │  │                 │
│ • Documents   │  ├────────────────────────────────────┤  │ • Proofreading  │
│ • Templates   │  │                                    │  │ • Dictionary    │
│ • Outline     │  │     Paginated Paper Canvas         │  │ • Find/Replace  │
│ • History     │  │     (8.5" × 11" default)           │  │ • Comments      │
│               │  │                                    │  │ • Statistics    │
│               │  ├────────────────────────────────────┤  │                 │
│               │  │         Footer Edit Region         │  │                 │
│               │  └────────────────────────────────────┘  │                 │
├───────────────┴──────────────────────────────────────────┴─────────────────┤
│ 142 words · 894 chars · Page 1 of 1     Spellcheck On   [Web|Page]  100% ▾ │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Complete Feature & Functionality Matrix

Every MS Word and Google Docs capability is accounted for below, mapped to its build phase (`P1`–`P7`).

### A. File, Library & Document Management
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Inline Document Title | Click title in top bar to rename; commits on Enter/blur and auto-saves. | P1 |
| Auto-Save (Local) | Debounced automatic save to browser storage with quiet timestamp state. | P1 |
| New / Reset Document | Create a fresh blank document with unsaved-content guard where appropriate. | P1 |
| Document Library Drawer | List, search, sort, pin/star, rename, duplicate, and delete local documents. | P6 |
| Document Templates | Starter gallery: Blank, Resume, Business Letter, Meeting Notes, Academic Essay, Project Brief. | P6 |
| Snapshot Version History | Automatic periodic + manual named checkpoints, preview diff, one-click restore. | P6 |
| Document Import | Import `.html`, `.md`, `.txt`, and `.docx` files directly into editable blocks. | P6 |
| Document Metadata | Author, subject, keywords, created/modified timestamps, and document stats summary. | P6 |

### B. Core Rich Text & Character Formatting
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Undo / Redo Stack | Full multi-step ProseMirror transaction history with toolbar enabled/disabled sync. | P1 |
| Clipboard Controls | Cut, Copy, Paste, and Paste as Plain Text (strip external styles cleanly). | P1 |
| Font Family Picker | Curated serif, sans-serif, and monospace font menu with live font previews. | P1 |
| Font Size Control | Preset dropdown (`8pt`–`72pt`), editable numeric input, and step `-` / `+` buttons. | P1 |
| Inline Emphasis | Bold, Italic, Underline, Strikethrough with active selection reflection. | P1 |
| Subscript / Superscript | Scientific, mathematical, and ordinal formatting (`H₂O`, `x²`). | P1 |
| Text & Highlight Colors | Curated palette swatches, recent colors, custom hex input, and reset action. | P1 |
| Clear All Formatting | Strip all inline marks and reset selected block style to Normal text. | P1 |
| Format Painter | Copy formatting from selection and paint onto next selected text (single or lock). | P2 |
| Underline Styles | Single, double, dotted, dashed, and underline color options. | P2 |
| Change Case Transform | `UPPERCASE`, `lowercase`, `Title Case`, `Sentence case`, `tOGGLE cASE`. | P2 |
| Letter Spacing / Kerning | Tight, normal, relaxed, and custom tracking values for headings and body. | P2 |

### C. Paragraph & Block Formatting
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Style Presets | Normal, Title, Subtitle, Heading 1–4 (expandable to H5–H6), Quote, Code. | P1 |
| Text Alignment | Left, Center, Right, and Justified paragraph alignment. | P1 |
| Bulleted & Numbered Lists | Nested ordered/unordered lists with indent/outdent controls. | P1 |
| List Marker Styles | Disc, circle, square, dash; decimal, alpha, roman; start-numbering override. | P2 |
| Checklists / Task Lists | Interactive checkbox items for meeting notes and action plans. | P2 |
| Line & Paragraph Spacing | Presets (`1.0`, `1.15`, `1.5`, `2.0`, `2.5`, custom) + space before/after paragraph. | P2 |
| Paragraph Borders & Shading | Background fill, top/bottom/all borders, callout box styling. | P2 |
| First-Line & Hanging Indent | Numeric dialog + draggable horizontal ruler triangles. | P2 |
| Pagination Flow Controls | `Keep with next`, `Keep lines together`, and `Page break before`. | P4 |

### D. Tables (MS Word & Google Docs Parity)
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Visual Grid Table Creator | Hover `10 × 8` grid selector plus custom Rows × Columns modal input. | P3 |
| Row & Column Operations | Insert row above/below, insert column left/right, delete row/column/table. | P3 |
| Merge & Split Cells | Multi-cell drag selection, merge into single cell, split merged cells. | P3 |
| Interactive Resizing | Drag column borders to resize; distribute column widths / row heights evenly. | P3 |
| Table Styling & Presets | Header row, Total row, Banded/striped rows, First/last column emphasis. | P3 |
| Cell Formatting | Background fill color, vertical align (top/middle/bottom), cell padding presets. | P3 |
| Border Customization | Per-cell or full-table border toggle, width (`0.5pt`–`4pt`), style, and color. | P3 |
| Table Sorting | Sort rows ascending/descending by selected column (text or numeric). | P3 |
| Repeat Header Row | Automatically repeat table header on paginated page splits and print/PDF. | P4 |

### E. Insert & Media Elements
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Image Insertion | Upload local file (embedded safely), drag-and-drop, or paste image URL. | P3 |
| Image Editing Controls | Resize handles with aspect ratio lock, align L/C/R, inline/wrap, alt text, border, caption. | P3 |
| Hyperlinks | Insert/edit/remove links, auto-link typed URLs, internal heading anchor links, hover card. | P3 |
| Horizontal Rule | Clean divider line with subtle thickness/style options. | P3 |
| Special Characters & Symbols | Searchable modal for currency, math, Greek, arrows, punctuation, and emoji. | P3 |
| Callout & Quote Blocks | Styled informational note, warning, summary, and pull-quote containers. | P3 |
| Code Blocks | Monospace container with optional language label and copy button. | P3 |
| Dynamic Date & Time | Insert formatted current date, time, or timestamp. | P4 |
| Table of Contents (TOC) | Auto-generated clickable TOC reflecting heading hierarchy with refresh action. | P4 |
| Math Equations | Inline and block math editor (LaTeX syntax rendered cleanly). | P4 |
| Page Break & Section Break | Explicit manual page break and section break for layout/header changes. | P4 |
| Bookmarks & Cross-References | Named anchors in body text for internal navigation. | P4 |

### F. Page Layout & Design
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Paper Size Presets | US Letter (`8.5×11"`), A4 (`210×297mm`), Legal, Tabloid, Executive, Custom. | P2 |
| Page Orientation | Portrait and Landscape switching with live sheet recalculation. | P2 |
| Margins | Normal (`1"`), Narrow (`0.5"`), Moderate, Wide, and Custom T/B/L/R values. | P2 |
| Interactive Horizontal Ruler | Shows inch/cm ticks, shaded margin zones, draggable first-line/left/right indents. | P2 |
| Multi-Column Layout | 1, 2, or 3 text columns with configurable gutter spacing and optional divider line. | P2 |
| True Paginated Canvas | Automatic visual page breaks mirroring print output page dimensions. | P4 |
| Page Background & Borders | Solid paper tint or subtle formal page border frame. | P4 |
| Watermarks | Diagonal or horizontal background text (`DRAFT`, `CONFIDENTIAL`, custom), opacity, size. | P4 |
| Document Themes | One-click coordinated heading/body font pairings and accent palettes. | P6 |

### G. Headers, Footers & Academic References
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Header & Footer Regions | Double-click top/bottom margin areas to enter dedicated edit mode. | P4 |
| Dynamic Auto-Fields | `Page #`, `Total Pages`, `Page X of Y`, `Document Title`, `Current Date`, `Author`. | P4 |
| First-Page & Odd/Even Options | `Different first page` (for cover pages) and `Different odd & even pages`. | P4 |
| Footnotes & Endnotes | Inline superscript reference markers linked to numbered note blocks. | P4 |
| Citations & Bibliography | Simple reference store supporting APA, MLA, and Chicago formatted output. | P6 |

### H. Spell Check, Custom Dictionary & Proofreading
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Native Browser Spellcheck | Instant red underlines powered by browser spellcheck, toggleable in status bar & Review tab. | P1 (toggle) / P5 (panel) |
| Custom Dictionary Panel | View, add, edit, search, and delete custom whitelist words (brand names, jargon, names). | P5 |
| Dictionary Import / Export | Import/export custom dictionary as `.txt` or `.json` for reuse across devices. | P5 |
| Proofreading Review Scanner | Flags repeated words (`the the`), double spaces, unmatched quotes/brackets, long sentences. | P5 |
| Ignore Once / Ignore All | Session ignore list vs. permanent custom dictionary whitelist. | P5 |
| Smart Typography (AutoCorrect) | Optional toggle for straight-to-curly quotes, `--` to `—`, `...` to `…`, `(c)` to `©`. | P5 |
| Language Selection | Sets document `lang` attribute so browser spellcheck adapts to locale (`en-US`, `en-GB`, etc.). | P5 |

### I. Review, Navigation & Collaboration (Local-First)
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Find & Replace Bar | Live search highlight, Next/Prev match stepping, Match Case, Whole Word, Regex, Replace/All. | P2 |
| Document Outline Sidebar | Auto-generated clickable heading tree with active section highlight. | P5 |
| Inline Margin Comments | Highlight text to attach a note, threaded replies, resolve/reopen, filter view. | P5 |
| Track Changes / Suggesting | Toggle Edit vs. Suggest mode with visual insertion/deletion styling and Accept/Reject controls. | P5 |
| Readability & Document Stats | Detailed modal: words, chars (with/without spaces), sentences, paragraphs, reading/speaking time, reading level. | P5 |

### J. View, Accessibility & Ergonomics
| Feature | Description | Phase |
| :--- | :--- | :---: |
| Zoom Controls | Stepper, presets (`50%`, `75%`, `90%`, `100%`, `125%`, `150%`, `200%`), Fit Width. | P1 |
| View Modes | Print Layout (paginated sheet) vs. Pageless / Continuous Web view. | P2 |
| Focus / Zen Mode | Collapse chrome and sidebars for uninterrupted writing (`Esc` exits). | P2 |
| Toggle Guides | Show/hide ruler, invisible formatting marks (`¶`, `·`, `→`), and table gridlines. | P4 |
| Keyboard Shortcuts Dialog | Searchable reference sheet triggered via `Ctrl/Cmd + /`. | P2 |
| Accessibility | Full `aria-label` / `aria-pressed` states, visible focus rings, screen-reader friendly dialogs, `prefers-reduced-motion`. | P1+ |
| Mobile-Friendly Screens | Edge-to-edge readable canvas on phones (`375px–430px`), slim sticky top bar, compact horizontally scrollable thumb-zone formatting bar (`44px` tap targets), and slide-up bottom sheets for styles/font/colors/document options. Aggregate sticky chrome stays compact for maximum writing space. | P1+ |

### K. Multi-Format Export & Print Pipeline
| Format | Fidelity & Output Details | Phase |
| :--- | :--- | :---: |
| **Print-Ready PDF** | Dedicated `@page` + `@media print` stylesheet honoring paper size, orientation, margins, headers/footers, page numbers, table breaks, and hiding app chrome. | P1 (basic print) / P7 (full) |
| **Microsoft Word (`.docx`)** | True client-side OOXML `.docx` generation from the ProseMirror JSON AST: preserves headings, fonts, sizes, inline marks, colors, alignment, lists, tables (widths, borders, shading, merges), images, hyperlinks, headers/footers, page breaks, and page setup. | P7 |
| **HTML (`.html`)** | Clean, self-contained semantic HTML5 file with embedded minimal print-friendly stylesheet and image data. | P7 |
| **Markdown (`.md`)** | Structured GitHub-Flavored Markdown preserving headings, bold/italic/strike, lists, blockquotes, code blocks, links, images, and tables. | P7 |
| **Plain Text (`.txt`)** | Clean UTF-8 text export with smart spacing for headings, lists, and table rows. | P7 |
| **Print Preview Modal** | Interactive preview showing exact page breaks, orientation, margin bounds, and header/footer rendering before exporting. | P7 |

---

## 3. Keyboard Shortcut Matrix

| Category | Action | Windows / Linux | macOS |
| :--- | :--- | :--- | :--- |
| File | New / Save Snapshot / Print | `Ctrl + Alt + N` / `Ctrl + S` / `Ctrl + P` | `⌘⌥N` / `⌘S` / `⌘P` |
| Edit | Undo / Redo | `Ctrl + Z` / `Ctrl + Y` | `⌘Z` / `⌘⇧Z` |
| Edit | Cut / Copy / Paste / Plain Paste | `Ctrl + X` / `C` / `V` / `Ctrl + Shift + V` | `⌘X` / `⌘C` / `⌘V` / `⌘⇧V` |
| Edit | Select All / Find & Replace | `Ctrl + A` / `Ctrl + F` / `Ctrl + H` | `⌘A` / `⌘F` / `⌘⇧H` |
| Format | Bold / Italic / Underline / Strike | `Ctrl + B` / `I` / `U` / `Alt + Shift + 5` | `⌘B` / `⌘I` / `⌘U` / `⌘⇧X` |
| Format | Subscript / Superscript | `Ctrl + ,` / `Ctrl + .` | `⌘,` / `⌘.` |
| Format | Clear Formatting / Format Painter | `Ctrl + \` / `Ctrl + Alt + C/V` | `⌘\` / `⌘⌥C/V` |
| Blocks | Normal / Heading 1–4 | `Ctrl + Alt + 0..4` | `⌘⌥0..4` |
| Blocks | Bullet List / Numbered List | `Ctrl + Shift + 8` / `7` | `⌘⇧8` / `⌘⇧7` |
| Align | Left / Center / Right / Justify | `Ctrl + Shift + L` / `E` / `R` / `J` | `⌘⇧L` / `⌘⇧E` / `⌘⇧R` / `⌘⇧J` |
| Insert | Link / Page Break / Comment | `Ctrl + K` / `Ctrl + Enter` / `Ctrl + Alt + M` | `⌘K` / `⌘Enter` / `⌘⌥M` |
| View | Shortcuts Help / Focus Mode | `Ctrl + /` / `Ctrl + Shift + F` | `⌘/` / `⌘⇧F` |

---

## 4. Data Model & Storage Architecture

All persistence flows through a clean local repository interface so storage can later be upgraded to cloud sync (e.g., Firestore) without changing editor logic.

```ts
interface FolioDocument {
  id: string;
  title: string;
  content: JSONContent;          // Canonical ProseMirror AST
  cachedHtml?: string;           // Fast thumbnail/print cache
  pageSetup: {
    size: 'letter' | 'a4' | 'legal' | 'tabloid' | 'executive' | 'custom';
    widthIn: number;
    heightIn: number;
    orientation: 'portrait' | 'landscape';
    marginsIn: { top: number; right: number; bottom: number; left: number };
    columns: 1 | 2 | 3;
    columnGapIn: number;
    backgroundColor: string;
    watermark?: { text: string; opacity: number; angle: number; enabled: boolean };
  };
  headerFooter: {
    differentFirstPage: boolean;
    differentOddEven: boolean;
    headerHtml: string;
    footerHtml: string;
    firstPageHeaderHtml?: string;
    firstPageFooterHtml?: string;
    showPageNumbers: boolean;
    pageNumberFormat: 'page' | 'pageOfTotal';
  };
  comments: DocumentComment[];
  metadata: {
    author: string;
    language: string;
    starred: boolean;
    tags: string[];
    createdAt: number;
    updatedAt: number;
  };
}

interface EditorPreferences {
  activeTab: 'home' | 'insert' | 'layout' | 'references' | 'review' | 'view';
  zoom: number;                  // 0.5 – 2.0
  viewMode: 'page' | 'web';
  spellCheckEnabled: boolean;
  showRuler: boolean;
  showFormattingMarks: boolean;
  smartTypography: boolean;
  customDictionary: string[];    // Persisted locally
  ignoredWords: string[];        // Session-level
}
```

### Storage Strategy
- **Immediate (`P1–P5`)**: `localStorage` for active document, preferences, and custom dictionary — wrapped in quota/parse error recovery so corrupted or full storage never crashes the editor.
- **Scale-Up (`P6`)**: Automatic `IndexedDB` upgrade for multi-document libraries, base64 images, and version history snapshots.
- **Future Cloud Option**: Swap the `DocumentRepository` adapter to Firebase Firestore + Auth without modifying any editor components.

---

## 5. Technical Architecture & Export Pipeline

```text
┌────────────────────────────────────────────────────────────────┐
│                     UI Shell & Toolbar Tabs                    │
│   Top Bar · Compact Tabbed Toolbar · Side Drawers · Status Bar │
└──────────────────────────────┬─────────────────────────────────┘
                               ▼
┌────────────────────────────────────────────────────────────────┐
│                Tiptap / ProseMirror Editor Core                │
│  StarterKit · TextStyle · FontFamily · FontSize · Color ·      │
│  Highlight · Underline · Subscript · Superscript · TextAlign · │
│  TaskList · Table Extensions · Image · Link · Custom Nodes     │
│  (Header/Footer · PageBreak · Footnote · TOC · Watermark)      │
└──────────────┬─────────────────────────────────┬───────────────┘
               ▼                                 ▼
┌──────────────────────────────┐  ┌──────────────────────────────┐
│   Local Repository Layer     │  │       Export Pipeline        │
│  Auto-save · Quota Guard ·   │  │  • AST → .docx (OOXML)       │
│  Custom Dictionary · History │  │  • CSS @page → PDF Print     │
│  (localStorage / IndexedDB)  │  │  • AST → Standalone .html    │
│                              │  │  • AST → GFM .md / .txt      │
└──────────────────────────────┘  └──────────────────────────────┘
```

### Key Non-Functional Targets
- **Input Latency**: Typing and formatting updates stay smooth at `<16ms` per frame on 10,000+ word documents.
- **Paste Hygiene**: External web/Word HTML pasted into the canvas preserves meaningful structure (headings, bold/italic, links, lists, tables) while stripping broken inline layout hacks.
- **Zero Dead Controls**: Every rendered button belongs to the active built phase with a working handler; future-phase features are added incrementally as each milestone ships.
- **Resilience**: Autosave never blocks typing; export errors surface friendly inline toast messages with recovery guidance.

---

## 6. Phased Implementation Roadmap

### Phase 1 — Rich Text Editor & Core Formatting Toolbar *(Immediate First Build)*
- Clean studio shell: compact Top Bar (`Folio`, inline document title, Save state, New Document, Print), Home formatting toolbar, centered Letter-sized paper canvas, quiet Status Bar.
- Tiptap / ProseMirror core with Undo/Redo, font family & size picker (`8pt–72pt` + stepper), Bold/Italic/Underline/Strikethrough, Subscript/Superscript, text & highlight color pickers, paragraph style presets (`Normal`, `Title`, `Subtitle`, `H1–H4`, `Quote`), Left/Center/Right/Justify alignment, Bullet & Numbered lists, Indent/Outdent, Clear Formatting.
- Live word count, character count, estimated page count, spellcheck toggle, zoom selector (`50%–200%`), keyboard shortcuts, and debounced `localStorage` auto-save.
- **Done When**: You can open Folio, write and format a rich multi-paragraph document with headings/lists/colors, reload the page with everything intact, and print cleanly via `Ctrl/Cmd + P`.

### Phase 2 — Advanced Typography, Find & Replace, Ruler & Page Setup
- Format Painter, case transform, line & paragraph spacing controls, checklists, paragraph shading/borders, letter spacing.
- Interactive Find & Replace bar (match case, whole word, replace all).
- Page Setup dialog (paper sizes, Portrait/Landscape, margins), horizontal interactive ruler, multi-column layout toggle, Focus/Zen mode, Keyboard Shortcuts dialog, Web/Pageless view toggle.

### Phase 3 — Rich Insertions: Tables, Images, Links & Symbols
- Visual grid table creator + contextual Table toolbar (insert/delete rows & columns, merge/split, resize, borders, shading, header/banded styles, sorting).
- Image upload/URL/drag-drop with resize handles, alignment, alt text, and captions.
- Hyperlinks with hover edit/unlink, horizontal rules, callout boxes, code blocks, and searchable special characters/symbols picker.

### Phase 4 — True Pagination, Headers, Footers & References
- Double-click Header & Footer editing areas with `Different first page` / odd-even options and auto-fields (`Page X of Y`, Date, Title).
- True visual page breaks, manual page/section breaks, Table of Contents generator, Footnotes/Endnotes, Watermarks, Page Borders, formatting marks (`¶`), and inline math equations.

### Phase 5 — Spell Check Panel, Custom Dictionary, Outline & Review
- Dedicated Proofreading & Custom Dictionary right drawer (add/edit/delete/import/export words, ignore lists, rule-based style hints, smart typography).
- Auto-updating Document Outline sidebar with click-to-jump navigation.
- Inline margin Comments (threaded replies, resolve/reopen), Track Changes / Suggesting mode, and detailed Readability & Statistics modal.

### Phase 6 — Document Library, Templates, History & Import
- Local multi-document library (`IndexedDB` upgrade), search/star/duplicate/delete, starter Template gallery, Snapshot Version History with restore, and `.html`/`.md`/`.txt`/`.docx` import.

### Phase 7 — Full Multi-Format Export & Print Preview
- Client-side real OOXML `.docx` exporter, polished Print-Ready PDF stylesheet & Print Preview modal, standalone `.html`, GFM `.md`, and `.txt` export with inline confirmation toasts.
