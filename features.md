# Folio — Master Features, Audit Fixes & Aesthetic Specification

> Living engineering roadmap tracking every audited flaw fix, aesthetic refinement, icon upgrade, expanded font catalog, and best-in-class word processor feature—executed phase by phase.

---

## Design & Aesthetic Principles

- **Visual Posture**: Calm Swiss editorial studio — crisp paper-on-desk framing, hairline dividers (`1px solid`), zero decorative pill clutter, zero pulsing status dots, `tabular-nums` for all metrics/rulers/zoom.
- **Dual-Theme Studio Chrome**:
  - **Light Studio (Default)**: Cool slate desk (`#F4F5F7`), pure paper (`#FFFFFF`), ink (`#141821`), muted (`#5C6475`), cobalt accent (`#1D4ED8`).
  - **Dark Studio**: Deep slate desk (`#0E1117`), elevated chrome (`#161B24`), hairline border (`#262D3B`), high-contrast ink (`#E8ECF4`), optional crisp white paper (print fidelity) or tinted night paper.
- **Typography**:
  - **UI Chrome**: `Plus Jakarta Sans` (400 / 500 / 600 / 700)
  - **Document Body Default**: `DM Sans` (11pt / 1.55 line height)
  - **Counters / Rulers / Zoom**: `JetBrains Mono` (`tabular-nums`)
  - **Document Font Library**: 36+ curated typefaces across 6 categories loaded lazily on demand.
- **Iconography**: 100% consistent `lucide-react` stroke system across desktop ribbon, contextual table toolbar, floating bubble menu, drawers, and mobile bottom bar—zero raw Unicode glyph substitutes.
- **Mobile Ergonomics**: Compact sticky chrome (`<= 12%` of viewport height), `44px` minimum touch targets, edge-to-edge readable canvas, slide-up bottom sheets for formatting/insert/library/export.

---

## Phase A — Audit Fixes, Icons, Dark Studio, Bubble Menu & Font Library *(Completed)*

| Item | Area | Status |
| :--- | :--- | :---: |
| Replace Unicode `↕` line spacing, raw mobile `B/I/U/S`, redundant `¶` label, and plain text table buttons with crisp `lucide-react` icons | Icons & Craft | `[x]` |
| Add **Ribbon Collapse / Expand** toggle to reclaim vertical canvas on laptops | Aesthetics | `[x]` |
| Add **Dark Mode Studio Chrome** toggle with Tailwind v4 `@custom-variant dark` and complete surface/text pairing | Aesthetics | `[x]` |
| Add **Floating Selection Bubble Menu** (Bold, Italic, Underline, Strike, Color, Highlight, Link, Comment) right beside selected text | Ergonomics | `[x]` |
| Expand font picker to **36+ fonts** grouped by Sans, Serif, Slab/Display, Mono, Script, Accessibility — with search, Recently Used, and lazy Google Font loading | Typography | `[x]` |
| Clean mobile `375px` top bar spacing so document title breathes comfortably | Mobile | `[x]` |
| Add active scroll-spy highlight to **Document Outline** & active checkmark to **Line Spacing** menu | Polish | `[x]` |
| Add **Document-level Theme CSS** (non-destructive; stops wiping inline font accents or resetting cursor) | Bug Fix | `[x]` |
| Add **true Smart Quotes** (`“”` / `‘’`) plus em-dash, ellipsis, copyright/trademark without swallowing marks | Bug Fix | `[x]` |
| Fix multi-column CSS (`break-inside: avoid` on tables/images/callouts/code + dynamic `columnGap`) | Bug Fix | `[x]` |
| Add synchronous **auto-save flush** on document switch & `beforeunload` | Reliability | `[x]` |
| Sanitize imported HTML and Print Preview HTML with **DOMPurify** | Security | `[x]` |
| Upgrade **`.docx` export**: embed real base64 images via `ImageRun`, preserve `colspan`/`rowspan` merged cells, native multi-level bullet & numbered OOXML lists, repeating header rows | Export Fidelity | `[x]` |
| Add **`.docx` import** via client-side `mammoth` | Import | `[x]` |

---

## Phase B — True Pagination, Interactive Ruler & Storage Scale *(Completed)*

| Item | Area | Status |
| :--- | :--- | :---: |
| **True Page-by-Page Layout**: live cursor page indicator (`Page X of Y`), visual page break indicators matching exact paper dimensions, repeating headers/footers in print margin boxes, real `Different first page` suppression | Pagination | `[x]` |
| **Interactive Horizontal Ruler**: draggable left/right margin handles synced to active page setup | Layout | `[x]` |
| **IndexedDB Storage Adapter**: move documents, embedded images, and snapshots off the 5MB `localStorage` limit with instant boot fallback | Storage | `[x]` |
| **Inline Diff Version History**: word-level green/red comparison between saved snapshot and current draft | History | `[x]` |
| **Multi-Match Find & Replace**: highlight all matches simultaneously via ProseMirror `DecorationSet` + regex toggle | Search | `[x]` |
| **Command Palette (`Ctrl/Cmd + Shift + P`)**: instant fuzzy launcher for formatting, insert, layout, view, and export actions | Productivity | `[x]` |

---

## Phase C — Rich Tables, Images, Slash Commands & Typography Depth *(Completed)*

| Item | Area | Status |
| :--- | :--- | :---: |
| **Slash Command Menu (`/`)**: type `/` on any blank line or after a space to insert headings, tables, callouts, images, math, footnotes, code blocks, checklists, dividers, page breaks, section breaks, TOC, or dates | Ergonomics | `[x]` |
| **On-Canvas Image Floating Bar**: floating align/width (25/50/75/100%)/alt-text/caption/delete bar, drag-and-drop & paste image files | Media | `[x]` |
| **Advanced Table Studio**: column sorting (A→Z / Z→A / numeric), distribute columns evenly, custom border styles, vertical alignment, banded rows preset | Tables | `[x]` |
| **Typography Depth**: paragraph space before/after, letter spacing (tracking), underline styles (solid/double/dotted/wavy), small caps | Typography | `[x]` |
| **Document-Level Styles Manager**: update Normal / H1–H4 globally to match selection | Styles | `[x]` |

---

## Phase D — Academic, Legal & Publishing Suite *(Completed)*

| Item | Area | Status |
| :--- | :--- | :---: |
| **Live Footnotes & Endnotes** with automatic numbering & rendered footnote section | References | `[x]` |
| **Dynamic Table of Contents** generated from document headings | References | `[x]` |
| **Math / LaTeX Equations** (KaTeX display & inline equation preview blocks) | Academic | `[x]` |
| **Citations & Bibliography** manager (APA, MLA, Chicago) | Academic | `[x]` |
| **Section Breaks** (mixed Portrait / Landscape & per-section headers) | Layout | `[x]` |
| **Line Numbering** & **SVG Charts from Tables** (bar & line) | Publishing | `[x]` |

---

## Phase E — Anchored Review, Offline Dictionary & Local Backup *(Completed)*

| Item | Area | Status |
| :--- | :--- | :---: |
| **Anchored Inline Comments**: ProseMirror highlight spans linked to sidebar threads with click-to-jump sync | Review | `[x]` |
| **Exact Proofreader Span Replacement**: replace the exact occurrence clicked (even across inline marks) | Proofread | `[x]` |
| **Track Changes / Suggesting Mode**: inline insertions & deletions with Accept all / Reject all controls | Review | `[x]` |
| **Compare Documents**: inline redline and side-by-side diff between snapshots or two documents | Review | `[x]` |
| **Page Thumbnails Pane**: miniature visual page jump rail | Navigation | `[x]` |
| **Offline Backup Bundle (`.folio.json`)** (export/restore all docs locally) | Ecosystem | `[x]` |
| **Optional Cloud Sync & Collaboration**: Firebase Firestore + Auth, live presence, share links (intentionally omitted per local-first browser storage choice) | Ecosystem | `[ ]` |
