import { Extension, Mark, Node, mergeAttributes } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Image from '@tiptap/extension-image';
import { renderLatexToHtml } from './mathRender';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    lineHeight: {
      setLineHeight: (value: string) => ReturnType;
      unsetLineHeight: () => ReturnType;
    };
    paragraphSpacing: {
      setParagraphSpacing: (spaceBefore: string | null, spaceAfter: string | null) => ReturnType;
    };
    textTypography: {
      setLetterSpacing: (value: string | null) => ReturnType;
      setUnderlineStyle: (style: 'solid' | 'double' | 'dotted' | 'wavy' | null) => ReturnType;
      toggleSmallCaps: () => ReturnType;
    };
    pageBreak: {
      insertPageBreak: () => ReturnType;
    };
    sectionBreak: {
      insertSectionBreak: (opts?: { label?: string; orientation?: 'portrait' | 'landscape'; headerText?: string }) => ReturnType;
    };
    callout: {
      toggleCallout: () => ReturnType;
    };
    footnoteRef: {
      insertFootnoteRef: (id: string, number: number) => ReturnType;
    };
    mathBlock: {
      insertMathBlock: (latex: string, display?: boolean) => ReturnType;
    };
    chartBlock: {
      insertChartBlock: (opts: { title: string; type: 'bar' | 'line'; labels: string[]; values: number[] }) => ReturnType;
    };
    commentAnchor: {
      setCommentAnchor: (commentId: string) => ReturnType;
      unsetCommentAnchor: (commentId: string) => ReturnType;
    };
    searchHighlight: {
      setSearchTerm: (opts: { query: string; matchCase: boolean; wholeWord: boolean; regex: boolean; activeIndex: number }) => ReturnType;
      clearSearchTerm: () => ReturnType;
    };
    trackChanges: {
      acceptAllTrackedChanges: () => ReturnType;
      rejectAllTrackedChanges: () => ReturnType;
    };
  }
}

export const LineHeight = Extension.create({
  name: 'lineHeight',

  addOptions() {
    return {
      types: ['paragraph', 'heading'],
      defaultLineHeight: null,
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          lineHeight: {
            default: this.options.defaultLineHeight,
            parseHTML: (element) => element.style.lineHeight || null,
            renderHTML: (attributes) => {
              if (!attributes.lineHeight) return {};
              return { style: `line-height: ${attributes.lineHeight}` };
            },
          },
          spaceBefore: {
            default: null,
            parseHTML: (element) => element.getAttribute('data-space-before') || element.style.marginTop || null,
            renderHTML: (attributes) => {
              if (!attributes.spaceBefore) return {};
              return {
                'data-space-before': attributes.spaceBefore,
                style: `margin-top: ${attributes.spaceBefore}`,
              };
            },
          },
          spaceAfter: {
            default: null,
            parseHTML: (element) => element.getAttribute('data-space-after') || element.style.marginBottom || null,
            renderHTML: (attributes) => {
              if (!attributes.spaceAfter) return {};
              return {
                'data-space-after': attributes.spaceAfter,
                style: `margin-bottom: ${attributes.spaceAfter}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setLineHeight:
        (value: string) =>
        ({ commands }) =>
          this.options.types.every((type: string) =>
            commands.updateAttributes(type, { lineHeight: value }),
          ),
      unsetLineHeight:
        () =>
        ({ commands }) =>
          this.options.types.every((type: string) =>
            commands.resetAttributes(type, 'lineHeight'),
          ),
      setParagraphSpacing:
        (spaceBefore: string | null, spaceAfter: string | null) =>
        ({ commands }) =>
          this.options.types.every((type: string) =>
            commands.updateAttributes(type, { spaceBefore, spaceAfter }),
          ),
    };
  },
});

export const TextTypography = Extension.create({
  name: 'textTypography',

  addGlobalAttributes() {
    return [
      {
        types: ['textStyle'],
        attributes: {
          letterSpacing: {
            default: null,
            parseHTML: (el) => el.style.letterSpacing || null,
            renderHTML: (attrs) =>
              attrs.letterSpacing ? { style: `letter-spacing: ${attrs.letterSpacing}` } : {},
          },
          smallCaps: {
            default: false,
            parseHTML: (el) => el.style.fontVariantCaps === 'small-caps',
            renderHTML: (attrs) =>
              attrs.smallCaps ? { style: 'font-variant-caps: small-caps' } : {},
          },
        },
      },
      {
        types: ['underline'],
        attributes: {
          underlineStyle: {
            default: 'solid',
            parseHTML: (el) => el.getAttribute('data-underline-style') || el.style.textDecorationStyle || 'solid',
            renderHTML: (attrs) => {
              if (!attrs.underlineStyle || attrs.underlineStyle === 'solid') return {};
              return {
                'data-underline-style': attrs.underlineStyle,
                style: `text-decoration-style: ${attrs.underlineStyle}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setLetterSpacing:
        (value: string | null) =>
        ({ chain }) =>
          chain().setMark('textStyle', { letterSpacing: value }).run(),
      setUnderlineStyle:
        (style) =>
        ({ chain, editor }) => {
          if (!style) {
            return chain().unsetUnderline().run();
          }
          if (!editor.isActive('underline')) {
            return chain().setUnderline().updateAttributes('underline', { underlineStyle: style }).run();
          }
          return chain().updateAttributes('underline', { underlineStyle: style }).run();
        },
      toggleSmallCaps:
        () =>
        ({ chain, editor }) => {
          const isOn = Boolean(editor.getAttributes('textStyle').smallCaps);
          return chain().setMark('textStyle', { smallCaps: !isOn }).run();
        },
    };
  },
});

export const PageBreak = Node.create({
  name: 'pageBreak',
  group: 'block',
  atom: true,
  selectable: true,

  parseHTML() {
    return [{ tag: 'div[data-page-break]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-page-break': 'true',
        class: 'folio-page-break',
        contenteditable: 'false',
      }),
      ['span', { class: 'folio-page-break-label' }, 'Page break'],
    ];
  },

  addCommands() {
    return {
      insertPageBreak:
        () =>
        ({ chain }) =>
          chain()
            .insertContent([
              { type: this.name },
              { type: 'paragraph', attrs: { textAlign: 'left' } },
            ])
            .focus()
            .run(),
    };
  },
});

export const SectionBreak = Node.create({
  name: 'sectionBreak',
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      label: { default: 'Next Section' },
      orientation: { default: 'portrait' },
      headerText: { default: '' },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-section-break]',
        getAttrs: (el) => {
          const node = el as HTMLElement;
          return {
            label: node.getAttribute('data-label') || 'Next Section',
            orientation: node.getAttribute('data-orientation') || 'portrait',
            headerText: node.getAttribute('data-header') || '',
          };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const desc = `${node.attrs.label} · ${node.attrs.orientation === 'landscape' ? 'Landscape' : 'Portrait'}${node.attrs.headerText ? ` · “${node.attrs.headerText}”` : ''}`;
    return [
      'div',
      {
        'data-section-break': 'true',
        'data-label': node.attrs.label,
        'data-orientation': node.attrs.orientation,
        'data-header': node.attrs.headerText,
        class: 'folio-section-break',
        contenteditable: 'false',
      },
      ['span', { class: 'folio-section-break-label' }, `Section break — ${desc}`],
    ];
  },

  addCommands() {
    return {
      insertSectionBreak:
        (opts) =>
        ({ chain }) =>
          chain()
            .insertContent([
              {
                type: this.name,
                attrs: {
                  label: opts?.label || 'New Section',
                  orientation: opts?.orientation || 'portrait',
                  headerText: opts?.headerText || '',
                },
              },
              { type: 'paragraph', attrs: { textAlign: 'left' } },
            ])
            .focus()
            .run(),
    };
  },
});

export const CalloutBox = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-callout]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-callout': 'true',
        class: 'folio-callout',
      }),
      0,
    ];
  },

  addCommands() {
    return {
      toggleCallout:
        () =>
        ({ commands }) =>
          commands.toggleWrap(this.name),
    };
  },
});

export const FootnoteRef = Node.create({
  name: 'footnoteRef',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      id: { default: '' },
      number: { default: 1 },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'sup[data-footnote-id]',
        getAttrs: (el) => {
          const node = el as HTMLElement;
          return {
            id: node.getAttribute('data-footnote-id') || '',
            number: Number(node.getAttribute('data-footnote-number') || '1'),
          };
        },
      },
    ];
  },

  renderHTML({ node }) {
    return [
      'sup',
      {
        'data-footnote-id': node.attrs.id,
        'data-footnote-number': String(node.attrs.number),
        class: 'folio-footnote-ref',
        title: `Footnote ${node.attrs.number}`,
      },
      `[${node.attrs.number}]`,
    ];
  },

  addCommands() {
    return {
      insertFootnoteRef:
        (id: string, number: number) =>
        ({ chain }) =>
          chain()
            .insertContent({ type: this.name, attrs: { id, number } })
            .focus()
            .run(),
    };
  },
});

export const MathBlock = Node.create({
  name: 'mathBlock',
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: { default: 'E = mc^2' },
      display: { default: true },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-math-latex]',
        getAttrs: (el) => ({
          latex: (el as HTMLElement).getAttribute('data-math-latex') || 'E = mc^2',
          display: (el as HTMLElement).getAttribute('data-display') !== 'false',
        }),
      },
    ];
  },

  renderHTML({ node }) {
    return [
      'div',
      {
        'data-math-latex': node.attrs.latex,
        'data-display': String(node.attrs.display),
        class: 'folio-math-block',
        contenteditable: 'false',
      },
      node.attrs.latex,
    ];
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('div');
      dom.className = 'folio-math-block';
      dom.setAttribute('data-math-latex', node.attrs.latex);
      dom.setAttribute('contenteditable', 'false');
      dom.innerHTML = renderLatexToHtml(node.attrs.latex, Boolean(node.attrs.display));
      return {
        dom,
        update(updatedNode) {
          if (updatedNode.type.name !== 'mathBlock') return false;
          dom.setAttribute('data-math-latex', updatedNode.attrs.latex);
          dom.innerHTML = renderLatexToHtml(updatedNode.attrs.latex, Boolean(updatedNode.attrs.display));
          return true;
        },
      };
    };
  },

  addCommands() {
    return {
      insertMathBlock:
        (latex: string, display = true) =>
        ({ chain }) =>
          chain()
            .insertContent([
              { type: this.name, attrs: { latex, display } },
              { type: 'paragraph', attrs: { textAlign: 'left' } },
            ])
            .focus()
            .run(),
    };
  },
});

function buildChartSvgElement(
  title: string,
  chartType: 'bar' | 'line',
  labels: string[],
  values: number[],
): HTMLElement {
  const wrapper = document.createElement('figure');
  wrapper.className = 'folio-chart-block';
  wrapper.setAttribute('data-chart-block', 'true');
  wrapper.setAttribute('contenteditable', 'false');

  const safeTitle = document.createElement('figcaption');
  safeTitle.className = 'folio-chart-title';
  safeTitle.textContent = title || 'Chart';
  wrapper.appendChild(safeTitle);

  const svgNS = 'http://www.w3.org/2000/svg';
  const width = 520;
  const height = 210;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(1, ...values.map((v) => Math.abs(v)));

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('class', 'w-full h-auto');

  // Gridlines
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', String(padL));
    line.setAttribute('x2', String(width - padR));
    line.setAttribute('y1', String(y));
    line.setAttribute('y2', String(y));
    line.setAttribute('stroke', '#e2e5eb');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);

    const txt = document.createElementNS(svgNS, 'text');
    txt.setAttribute('x', String(padL - 6));
    txt.setAttribute('y', String(y + 4));
    txt.setAttribute('text-anchor', 'end');
    txt.setAttribute('fill', '#64748b');
    txt.setAttribute('font-size', '10');
    txt.textContent = String(Math.round((maxVal * (4 - i)) / 4));
    svg.appendChild(txt);
  }

  const count = Math.max(1, values.length);
  const step = plotW / count;

  if (chartType === 'line') {
    const pts = values
      .map((val, idx) => {
        const cx = padL + idx * step + step / 2;
        const cy = padT + plotH - (Math.max(0, val) / maxVal) * plotH;
        return `${cx},${cy}`;
      })
      .join(' ');
    const poly = document.createElementNS(svgNS, 'polyline');
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', '#1d4ed8');
    poly.setAttribute('stroke-width', '2.5');
    poly.setAttribute('points', pts);
    svg.appendChild(poly);

    values.forEach((val, idx) => {
      const cx = padL + idx * step + step / 2;
      const cy = padT + plotH - (Math.max(0, val) / maxVal) * plotH;
      const circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', String(cx));
      circle.setAttribute('cy', String(cy));
      circle.setAttribute('r', '4');
      circle.setAttribute('fill', '#1d4ed8');
      svg.appendChild(circle);
    });
  } else {
    const barW = Math.max(14, step * 0.62);
    values.forEach((val, idx) => {
      const h = (Math.max(0, val) / maxVal) * plotH;
      const x = padL + idx * step + (step - barW) / 2;
      const y = padT + plotH - h;
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', String(barW));
      rect.setAttribute('height', String(Math.max(2, h)));
      rect.setAttribute('rx', '4');
      rect.setAttribute('fill', '#1d4ed8');
      svg.appendChild(rect);
    });
  }

  labels.forEach((lbl, idx) => {
    const cx = padL + idx * step + step / 2;
    const t = document.createElementNS(svgNS, 'text');
    t.setAttribute('x', String(cx));
    t.setAttribute('y', String(height - 12));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('fill', '#334155');
    t.setAttribute('font-size', '10');
    t.textContent = lbl.length > 10 ? `${lbl.slice(0, 9)}…` : lbl;
    svg.appendChild(t);
  });

  wrapper.appendChild(svg);
  return wrapper;
}

export const ChartBlock = Node.create({
  name: 'chartBlock',
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      title: { default: 'Data Chart' },
      chartType: { default: 'bar' },
      labels: { default: ['A', 'B', 'C'] },
      values: { default: [10, 20, 15] },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure[data-chart-block]',
        getAttrs: (el) => {
          const node = el as HTMLElement;
          try {
            return {
              title: node.getAttribute('data-title') || 'Data Chart',
              chartType: node.getAttribute('data-chart-type') === 'line' ? 'line' : 'bar',
              labels: JSON.parse(node.getAttribute('data-labels') || '[]'),
              values: JSON.parse(node.getAttribute('data-values') || '[]'),
            };
          } catch {
            return {};
          }
        },
      },
    ];
  },

  renderHTML({ node }) {
    return [
      'figure',
      {
        'data-chart-block': 'true',
        'data-title': node.attrs.title,
        'data-chart-type': node.attrs.chartType,
        'data-labels': JSON.stringify(node.attrs.labels || []),
        'data-values': JSON.stringify(node.attrs.values || []),
        class: 'folio-chart-block',
        contenteditable: 'false',
      },
      node.attrs.title || 'Data Chart',
    ];
  },

  addNodeView() {
    return ({ node }) => {
      let dom = buildChartSvgElement(
        node.attrs.title,
        node.attrs.chartType,
        node.attrs.labels || [],
        node.attrs.values || [],
      );
      return {
        dom,
        update(updatedNode) {
          if (updatedNode.type.name !== 'chartBlock') return false;
          const next = buildChartSvgElement(
            updatedNode.attrs.title,
            updatedNode.attrs.chartType,
            updatedNode.attrs.labels || [],
            updatedNode.attrs.values || [],
          );
          dom.replaceWith(next);
          dom = next;
          return true;
        },
      };
    };
  },

  addCommands() {
    return {
      insertChartBlock:
        (opts) =>
        ({ chain }) =>
          chain()
            .insertContent([
              {
                type: this.name,
                attrs: {
                  title: opts.title,
                  chartType: opts.type,
                  labels: opts.labels,
                  values: opts.values,
                },
              },
              { type: 'paragraph', attrs: { textAlign: 'left' } },
            ])
            .focus()
            .run(),
    };
  },
});

export const CommentAnchor = Mark.create({
  name: 'commentAnchor',
  inclusive: false,

  addAttributes() {
    return {
      commentId: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-comment-id'),
        renderHTML: (attrs) =>
          attrs.commentId
            ? {
                'data-comment-id': attrs.commentId,
                class: 'folio-comment-anchor',
              }
            : {},
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-comment-id]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setCommentAnchor:
        (commentId: string) =>
        ({ chain }) =>
          chain().setMark(this.name, { commentId }).run(),
      unsetCommentAnchor:
        (commentId: string) =>
        ({ tr, state, dispatch }) => {
          state.doc.descendants((node, pos) => {
            if (!node.isText) return;
            node.marks.forEach((mark) => {
              if (mark.type.name === this.name && mark.attrs.commentId === commentId) {
                tr.removeMark(pos, pos + node.nodeSize, mark.type);
              }
            });
          });
          if (dispatch) dispatch(tr);
          return true;
        },
    };
  },
});

export const TrackInsertion = Mark.create({
  name: 'trackInsertion',
  inclusive: false,

  parseHTML() {
    return [{ tag: 'ins[data-track-insert]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'ins',
      mergeAttributes(HTMLAttributes, {
        'data-track-insert': 'true',
        class: 'folio-track-insert',
      }),
      0,
    ];
  },
});

export const TrackDeletion = Mark.create({
  name: 'trackDeletion',
  inclusive: false,

  parseHTML() {
    return [{ tag: 'del[data-track-delete]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'del',
      mergeAttributes(HTMLAttributes, {
        'data-track-delete': 'true',
        class: 'folio-track-delete',
      }),
      0,
    ];
  },
});

export const TrackChangesHelpers = Extension.create({
  name: 'trackChangesHelpers',

  addCommands() {
    return {
      acceptAllTrackedChanges:
        () =>
        ({ tr, state, dispatch }) => {
          const insType = state.schema.marks.trackInsertion;
          const delType = state.schema.marks.trackDeletion;
          const deletions: { from: number; to: number }[] = [];

          state.doc.descendants((node, pos) => {
            if (!node.isText) return;
            if (delType && node.marks.some((m) => m.type === delType)) {
              deletions.push({ from: pos, to: pos + node.nodeSize });
            } else if (insType && node.marks.some((m) => m.type === insType)) {
              tr.removeMark(pos, pos + node.nodeSize, insType);
            }
          });

          for (let i = deletions.length - 1; i >= 0; i--) {
            tr.delete(deletions[i].from, deletions[i].to);
          }
          if (dispatch) dispatch(tr);
          return true;
        },
      rejectAllTrackedChanges:
        () =>
        ({ tr, state, dispatch }) => {
          const insType = state.schema.marks.trackInsertion;
          const delType = state.schema.marks.trackDeletion;
          const insertions: { from: number; to: number }[] = [];

          state.doc.descendants((node, pos) => {
            if (!node.isText) return;
            if (insType && node.marks.some((m) => m.type === insType)) {
              insertions.push({ from: pos, to: pos + node.nodeSize });
            } else if (delType && node.marks.some((m) => m.type === delType)) {
              tr.removeMark(pos, pos + node.nodeSize, delType);
            }
          });

          for (let i = insertions.length - 1; i >= 0; i--) {
            tr.delete(insertions[i].from, insertions[i].to);
          }
          if (dispatch) dispatch(tr);
          return true;
        },
    };
  },
});

interface SearchPluginState {
  query: string;
  matchCase: boolean;
  wholeWord: boolean;
  regex: boolean;
  activeIndex: number;
  decorations: DecorationSet;
}

const searchPluginKey = new PluginKey<SearchPluginState>('folioSearchHighlight');

function buildSearchDecorations(
  doc: import('@tiptap/pm/model').Node,
  opts: { query: string; matchCase: boolean; wholeWord: boolean; regex: boolean; activeIndex: number },
): DecorationSet {
  if (!opts.query) return DecorationSet.empty;
  const flags = opts.matchCase ? 'g' : 'gi';
  let compiled: RegExp;
  try {
    const base = opts.regex
      ? opts.query
      : opts.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = opts.wholeWord && !opts.regex ? `\\b${base}\\b` : base;
    compiled = new RegExp(pattern, flags);
  } catch {
    return DecorationSet.empty;
  }

  const decorations: Decoration[] = [];
  let matchIdx = 0;

  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    compiled.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = compiled.exec(node.text)) !== null) {
      if (m[0].length === 0) break;
      const from = pos + m.index;
      const to = from + m[0].length;
      const isActive = matchIdx === opts.activeIndex;
      decorations.push(
        Decoration.inline(from, to, {
          class: isActive ? 'folio-search-match-active' : 'folio-search-match',
        }),
      );
      matchIdx++;
    }
  });

  return DecorationSet.create(doc, decorations);
}

export const SearchHighlight = Extension.create({
  name: 'searchHighlight',

  addProseMirrorPlugins() {
    return [
      new Plugin<SearchPluginState>({
        key: searchPluginKey,
        state: {
          init: () => ({
            query: '',
            matchCase: false,
            wholeWord: false,
            regex: false,
            activeIndex: 0,
            decorations: DecorationSet.empty,
          }),
          apply: (tr, prev) => {
            const meta = tr.getMeta(searchPluginKey) as Partial<SearchPluginState> | undefined;
            if (meta) {
              const next = { ...prev, ...meta };
              return {
                ...next,
                decorations: buildSearchDecorations(tr.doc, next),
              };
            }
            if (tr.docChanged && prev.query) {
              return {
                ...prev,
                decorations: buildSearchDecorations(tr.doc, prev),
              };
            }
            return prev;
          },
        },
        props: {
          decorations(state) {
            return searchPluginKey.getState(state)?.decorations || DecorationSet.empty;
          },
        },
      }),
    ];
  },

  addCommands() {
    return {
      setSearchTerm:
        (opts) =>
        ({ tr, dispatch }) => {
          tr.setMeta(searchPluginKey, opts);
          if (dispatch) dispatch(tr);
          return true;
        },
      clearSearchTerm:
        () =>
        ({ tr, dispatch }) => {
          tr.setMeta(searchPluginKey, { query: '', activeIndex: 0 });
          if (dispatch) dispatch(tr);
          return true;
        },
    };
  },
});

export const ExtendedTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-bg') || element.style.backgroundColor || null,
        renderHTML: (attributes) => {
          if (!attributes.backgroundColor) return {};
          return {
            'data-bg': attributes.backgroundColor,
            style: `background-color: ${attributes.backgroundColor}`,
          };
        },
      },
      verticalAlign: {
        default: 'top',
        parseHTML: (element) => element.style.verticalAlign || 'top',
        renderHTML: (attributes) =>
          attributes.verticalAlign && attributes.verticalAlign !== 'top'
            ? { style: `vertical-align: ${attributes.verticalAlign}` }
            : {},
      },
      borderStyle: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-border-style') || null,
        renderHTML: (attributes) => {
          if (!attributes.borderStyle) return {};
          const color = attributes.borderColor || '#d5dae3';
          if (attributes.borderStyle === 'none') {
            return {
              'data-border-style': 'none',
              style: 'border-style: none',
            };
          }
          return {
            'data-border-style': attributes.borderStyle,
            style: `border: 1px ${attributes.borderStyle} ${color}`,
          };
        },
      },
      borderColor: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-border-color') || null,
        renderHTML: (attributes) =>
          attributes.borderColor ? { 'data-border-color': attributes.borderColor } : {},
      },
      width: {
        default: null,
        parseHTML: (element) => element.style.width || null,
        renderHTML: (attributes) =>
          attributes.width ? { style: `width: ${attributes.width}` } : {},
      },
    };
  },
});

export const ExtendedTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: '#f4f5f7',
        parseHTML: (element) => element.getAttribute('data-bg') || element.style.backgroundColor || '#f4f5f7',
        renderHTML: (attributes) => {
          if (!attributes.backgroundColor) return {};
          return {
            'data-bg': attributes.backgroundColor,
            style: `background-color: ${attributes.backgroundColor}`,
          };
        },
      },
      verticalAlign: {
        default: 'top',
        parseHTML: (element) => element.style.verticalAlign || 'top',
        renderHTML: (attributes) =>
          attributes.verticalAlign && attributes.verticalAlign !== 'top'
            ? { style: `vertical-align: ${attributes.verticalAlign}` }
            : {},
      },
      borderStyle: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-border-style') || null,
        renderHTML: (attributes) => {
          if (!attributes.borderStyle) return {};
          const color = attributes.borderColor || '#d5dae3';
          if (attributes.borderStyle === 'none') {
            return { 'data-border-style': 'none', style: 'border-style: none' };
          }
          return {
            'data-border-style': attributes.borderStyle,
            style: `border: 1px ${attributes.borderStyle} ${color}`,
          };
        },
      },
      borderColor: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-border-color') || null,
        renderHTML: (attributes) =>
          attributes.borderColor ? { 'data-border-color': attributes.borderColor } : {},
      },
      width: {
        default: null,
        parseHTML: (element) => element.style.width || null,
        renderHTML: (attributes) =>
          attributes.width ? { style: `width: ${attributes.width}` } : {},
      },
    };
  },
});

export const ExtendedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '100%',
        parseHTML: (element) => element.getAttribute('data-width') || element.style.width || '100%',
        renderHTML: (attributes) => ({
          'data-width': attributes.width,
          style: `width: ${attributes.width}; max-width: 100%; height: auto;`,
        }),
      },
      align: {
        default: 'center',
        parseHTML: (element) => element.getAttribute('data-align') || 'center',
        renderHTML: (attributes) => {
          const margin =
            attributes.align === 'left'
              ? '0 auto 0 0'
              : attributes.align === 'right'
                ? '0 0 0 auto'
                : '0 auto';
          return {
            'data-align': attributes.align,
            style: `display: block; margin: ${margin};`,
          };
        },
      },
      caption: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-caption') || '',
        renderHTML: (attributes) =>
          attributes.caption ? { 'data-caption': attributes.caption, title: attributes.caption } : {},
      },
    };
  },
});
