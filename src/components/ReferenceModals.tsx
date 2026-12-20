import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  CitationItem,
  CitationStyle,
  DocumentFootnote,
  DocumentSnapshot,
  FolioDocument,
} from '../types/editor';
import {
  computeWordDiff,
  countDiffChanges,
  extractPlainTextFromJson,
} from '../lib/diff';
import { renderLatexToHtml } from '../lib/mathRender';
import { formatBibliographyEntry, formatInTextCitation } from '../lib/citations';
import type { TableChartSeries } from '../lib/tableActions';

function RefModalFrame({
  open,
  title,
  maxWidth = 'max-w-lg',
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  maxWidth?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-xl bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-2xl animate-pop-in`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e2e5eb] dark:border-[#262d3b] shrink-0">
          <h2 className="text-[15px] font-semibold text-[#141821] dark:text-[#e8ecf4]">{title}</h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="w-8 h-8 -mr-1.5 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1 text-[#141821] dark:text-[#e8ecf4]">
          {children}
        </div>
      </div>
    </div>
  );
}

/* 1. Math / LaTeX Equation Modal */
export function MathModal({
  open,
  onClose,
  onInsert,
}: {
  open: boolean;
  onClose: () => void;
  onInsert: (latex: string, display: boolean) => void;
}) {
  const [latex, setLatex] = useState('\\int_{0}^{\\infty} e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}');
  const [displayMode, setDisplayMode] = useState(true);
  const previewHtml = useMemo(() => renderLatexToHtml(latex, displayMode), [latex, displayMode]);

  const presets = [
    ['Quadratic', 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}'],
    ['Sum', '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}'],
    ['Matrix', '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}'],
    ['Relativity', 'E = mc^2'],
  ];

  return (
    <RefModalFrame open={open} title="Insert math / LaTeX equation" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {presets.map(([label, expr]) => (
            <button
              key={label}
              type="button"
              onClick={() => setLatex(expr)}
              className="h-7 px-2.5 rounded-md bg-[#f4f5f7] dark:bg-[#0e1117] text-[11.5px] font-medium hover:bg-[#e2e5eb] dark:hover:bg-[#1f2633]"
            >
              {label}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder="Enter LaTeX expression…"
          className="w-full p-2.5 font-mono text-[12.5px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
        />

        <div className="p-4 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-[#f8f9fb] dark:bg-white text-[#141821] text-center overflow-x-auto min-h-[68px] flex items-center justify-center">
          <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </div>

        <label className="flex items-center gap-2 text-[12.5px] cursor-pointer">
          <input
            type="checkbox"
            checked={displayMode}
            onChange={(e) => setDisplayMode(e.target.checked)}
            className="accent-[#1d4ed8]"
          />
          Display block equation
        </label>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 px-3.5 rounded-lg text-[13px] font-medium hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]">
            Cancel
          </button>
          <button
            type="button"
            disabled={!latex.trim()}
            onClick={() => {
              onInsert(latex.trim(), displayMode);
              onClose();
            }}
            className="h-9 px-4 rounded-lg text-[13px] font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af] disabled:opacity-40"
          >
            Insert equation
          </button>
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 2. Footnotes & Endnotes Modal */
export function FootnotesModal({
  open,
  footnotes,
  onClose,
  onAddFootnote,
  onUpdateFootnote,
  onDeleteFootnote,
}: {
  open: boolean;
  footnotes: DocumentFootnote[];
  onClose: () => void;
  onAddFootnote: (text: string) => void;
  onUpdateFootnote: (id: string, text: string) => void;
  onDeleteFootnote: (id: string) => void;
}) {
  const [draft, setDraft] = useState('');

  return (
    <RefModalFrame open={open} title="Footnotes & endnotes" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-[12px] font-medium text-[#5c6475] dark:text-[#94a3b8]">
            Insert footnote at cursor (auto-numbered #{footnotes.length + 1})
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && draft.trim()) {
                  onAddFootnote(draft.trim());
                  setDraft('');
                }
              }}
              placeholder="Source or explanatory note…"
              className="flex-1 h-9 px-3 text-[13px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
            />
            <button
              type="button"
              disabled={!draft.trim()}
              onClick={() => {
                onAddFootnote(draft.trim());
                setDraft('');
              }}
              className="h-9 px-3.5 rounded-lg bg-[#1d4ed8] text-white text-[13px] font-medium inline-flex items-center gap-1 disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
              Insert
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {footnotes.length === 0 ? (
            <p className="text-[12.5px] text-[#5c6475] dark:text-[#94a3b8] text-center py-6">
              No footnotes added yet.
            </p>
          ) : (
            footnotes.map((fn) => (
              <div
                key={fn.id}
                className="flex items-start gap-2 p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-[#f8f9fb] dark:bg-[#0e1117]"
              >
                <span className="font-mono text-[11.5px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa] mt-1.5">
                  [{fn.number}]
                </span>
                <input
                  type="text"
                  value={fn.text}
                  onChange={(e) => onUpdateFootnote(fn.id, e.target.value)}
                  className="flex-1 h-8 px-2 text-[12.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24]"
                />
                <button
                  type="button"
                  onClick={() => onDeleteFootnote(fn.id)}
                  className="p-1.5 text-[#94a3b8] hover:text-[#dc2626]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 3. Citations & Bibliography Manager Modal */
export function CitationsModal({
  open,
  citations,
  style,
  onClose,
  onStyleChange,
  onAddCitation,
  onDeleteCitation,
  onInsertInText,
  onInsertBibliography,
}: {
  open: boolean;
  citations: CitationItem[];
  style: CitationStyle;
  onClose: () => void;
  onStyleChange: (style: CitationStyle) => void;
  onAddCitation: (item: Omit<CitationItem, 'id'>) => void;
  onDeleteCitation: (id: string) => void;
  onInsertInText: (item: CitationItem) => void;
  onInsertBibliography: () => void;
}) {
  const [authors, setAuthors] = useState('');
  const [year, setYear] = useState('2026');
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [url, setUrl] = useState('');

  return (
    <RefModalFrame open={open} title="Citations & bibliography" maxWidth="max-w-xl" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#f4f5f7] dark:bg-[#0e1117]">
            {(['APA', 'MLA', 'Chicago', 'IEEE', 'Harvard'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onStyleChange(s)}
                className={`h-7 px-3 rounded text-[12px] font-medium ${
                  style === s
                    ? 'bg-white dark:bg-[#1f2633] text-[#141821] dark:text-[#e8ecf4] shadow-sm'
                    : 'text-[#5c6475] dark:text-[#94a3b8]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={citations.length === 0}
            onClick={() => {
              onInsertBibliography();
              onClose();
            }}
            className="h-8 px-3 rounded-md bg-[#141821] dark:bg-[#1d4ed8] text-white text-[12px] font-medium disabled:opacity-40"
          >
            Insert {style === 'MLA' ? 'Works Cited' : 'References'}
          </button>
        </div>

        <div className="p-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] space-y-2">
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={authors}
              onChange={(e) => setAuthors(e.target.value)}
              placeholder="Authors (e.g. Smith, J.)"
              className="col-span-2 h-8 px-2.5 text-[12.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24]"
            />
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Year"
              className="h-8 px-2.5 text-[12.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24]"
            />
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title of work or article"
            className="w-full h-8 px-2.5 text-[12.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Journal / Publisher"
              className="h-8 px-2.5 text-[12.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24]"
            />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Optional URL / DOI"
              className="h-8 px-2.5 text-[12.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!authors.trim() || !title.trim()}
              onClick={() => {
                onAddCitation({
                  authors: authors.trim(),
                  year: year.trim() || 'n.d.',
                  title: title.trim(),
                  source: source.trim() || 'Self-published',
                  url: url.trim() || undefined,
                });
                setAuthors('');
                setTitle('');
                setSource('');
                setUrl('');
              }}
              className="h-8 px-3 rounded-md bg-[#1d4ed8] text-white text-[12px] font-medium disabled:opacity-40"
            >
              Add source
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {citations.map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117] space-y-1.5"
            >
              <p className="text-[12.5px] leading-snug">{formatBibliographyEntry(item, style)}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onInsertInText(item);
                    onClose();
                  }}
                  className="text-[11.5px] font-medium text-[#1d4ed8] dark:text-[#60a5fa] hover:underline"
                >
                  Insert {formatInTextCitation(item, style)}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCitation(item.id)}
                  className="text-[11.5px] text-[#dc2626] ml-auto"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 4. Section Break Modal */
export function SectionBreakModal({
  open,
  onClose,
  onInsert,
}: {
  open: boolean;
  onClose: () => void;
  onInsert: (opts: { label: string; orientation: 'portrait' | 'landscape'; headerText: string }) => void;
}) {
  const [label, setLabel] = useState('Appendix');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [headerText, setHeaderText] = useState('');

  return (
    <RefModalFrame open={open} title="Insert section break" maxWidth="max-w-sm" onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] dark:text-[#94a3b8] mb-1">Section name</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full h-9 px-3 text-[13px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] dark:text-[#94a3b8] mb-1">Section orientation</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['portrait', 'landscape'] as const).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOrientation(o)}
                className={`h-9 rounded-lg text-[12.5px] font-medium capitalize border ${
                  orientation === o
                    ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] border-[#bfdbfe]'
                    : 'border-[#e2e5eb] dark:border-[#262d3b]'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] dark:text-[#94a3b8] mb-1">Custom section header</label>
          <input
            type="text"
            value={headerText}
            onChange={(e) => setHeaderText(e.target.value)}
            placeholder="Optional header for this section"
            className="w-full h-9 px-3 text-[13px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="h-9 px-3 rounded-lg text-[13px]">Cancel</button>
          <button
            type="button"
            onClick={() => {
              onInsert({ label: label.trim() || 'New Section', orientation, headerText: headerText.trim() });
              onClose();
            }}
            className="h-9 px-4 rounded-lg bg-[#1d4ed8] text-white text-[13px] font-medium"
          >
            Insert break
          </button>
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 5. Inline Snapshot Diff & Document Comparison Modal */
export function CompareDiffModal({
  open,
  title,
  leftLabel,
  leftText,
  rightLabel,
  rightText,
  onClose,
}: {
  open: boolean;
  title: string;
  leftLabel: string;
  leftText: string;
  rightLabel: string;
  rightText: string;
  onClose: () => void;
}) {
  const [viewMode, setViewMode] = useState<'inline' | 'split'>('inline');
  const tokens = useMemo(() => computeWordDiff(leftText, rightText), [leftText, rightText]);
  const counts = useMemo(() => countDiffChanges(tokens), [tokens]);

  return (
    <RefModalFrame open={open} title={title} maxWidth="max-w-4xl" onClose={onClose}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e2e5eb] dark:border-[#262d3b]">
          <div className="text-[12px] font-mono tabular-nums flex items-center gap-3">
            <span className="text-[#15803d] dark:text-[#4ade80]">+{counts.added} added</span>
            <span className="text-[#dc2626] dark:text-[#f87171]">−{counts.removed} removed</span>
          </div>
          <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#f4f5f7] dark:bg-[#0e1117]">
            <button
              type="button"
              onClick={() => setViewMode('inline')}
              className={`h-7 px-3 rounded text-[12px] font-medium ${viewMode === 'inline' ? 'bg-white dark:bg-[#1f2633] shadow-sm' : 'text-[#5c6475]'}`}
            >
              Inline redline
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`h-7 px-3 rounded text-[12px] font-medium ${viewMode === 'split' ? 'bg-white dark:bg-[#1f2633] shadow-sm' : 'text-[#5c6475]'}`}
            >
              Side by side
            </button>
          </div>
        </div>

        {viewMode === 'inline' ? (
          <div className="p-4 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[13.5px] leading-relaxed whitespace-pre-wrap max-h-[58vh] overflow-y-auto">
            {tokens.map((tok, i) => {
              if (tok.type === 'insert') {
                return (
                  <ins key={i} className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 underline decoration-emerald-500">
                    {tok.value}
                  </ins>
                );
              }
              if (tok.type === 'delete') {
                return (
                  <del key={i} className="bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 line-through">
                    {tok.value}
                  </del>
                );
              }
              return <span key={i}>{tok.value}</span>;
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[58vh] overflow-y-auto">
            <div className="p-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5c6475] mb-2">{leftLabel}</div>
              <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{leftText}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5c6475] mb-2">{rightLabel}</div>
              <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{rightText}</p>
            </div>
          </div>
        )}
      </div>
    </RefModalFrame>
  );
}

/* 6. Compare Document Picker Modal */
export function ComparePickerModal({
  open,
  docs,
  activeDoc,
  snapshots,
  onClose,
  onSelectTarget,
}: {
  open: boolean;
  docs: FolioDocument[];
  activeDoc: FolioDocument;
  snapshots: DocumentSnapshot[];
  onClose: () => void;
  onSelectTarget: (label: string, text: string) => void;
}) {
  return (
    <RefModalFrame open={open} title="Compare current document with…" maxWidth="max-w-md" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-[#5c6475] mb-2">
            Saved snapshots
          </h3>
          {snapshots.length === 0 ? (
            <p className="text-[12.5px] text-[#5c6475]">No snapshots saved yet.</p>
          ) : (
            <div className="space-y-1.5">
              {snapshots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelectTarget(`Snapshot: ${s.label}`, extractPlainTextFromJson(s.content));
                    onClose();
                  }}
                  className="w-full p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] hover:border-[#1d4ed8] text-left text-[13px]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-[#5c6475] mb-2">
            Other documents
          </h3>
          <div className="space-y-1.5">
            {docs
              .filter((d) => d.id !== activeDoc.id)
              .map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onSelectTarget(d.title, extractPlainTextFromJson(d.content));
                    onClose();
                  }}
                  className="w-full p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] hover:border-[#1d4ed8] text-left text-[13px]"
                >
                  {d.title}
                </button>
              ))}
            {docs.filter((d) => d.id !== activeDoc.id).length === 0 && (
              <p className="text-[12.5px] text-[#5c6475]">No other documents in workspace.</p>
            )}
          </div>
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 7. Chart from Table Modal */
export function ChartFromTableModal({
  open,
  series,
  onClose,
  onInsert,
}: {
  open: boolean;
  series: TableChartSeries | null;
  onClose: () => void;
  onInsert: (opts: { title: string; type: 'bar' | 'line'; labels: string[]; values: number[] }) => void;
}) {
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [title, setTitle] = useState(series?.title || 'Table Chart');

  useEffect(() => {
    if (series) setTitle(series.title);
  }, [series]);

  if (!series) return null;

  return (
    <RefModalFrame open={open} title="Generate SVG chart from table" maxWidth="max-w-md" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] mb-1">Chart title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-9 px-3 text-[13px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
          />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(['bar', 'line'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setChartType(t)}
              className={`h-9 rounded-lg text-[12.5px] font-medium capitalize border ${
                chartType === t
                  ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] border-[#bfdbfe]'
                  : 'border-[#e2e5eb] dark:border-[#262d3b]'
              }`}
            >
              {t} chart
            </button>
          ))}
        </div>
        <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8]">
          Extracted {series.labels.length} data points from columns 1 & 2 ({series.labels.slice(0, 4).join(', ')}{series.labels.length > 4 ? '…' : ''}).
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 px-3 rounded-lg text-[13px]">Cancel</button>
          <button
            type="button"
            onClick={() => {
              onInsert({ title: title.trim() || 'Chart', type: chartType, labels: series.labels, values: series.values });
              onClose();
            }}
            className="h-9 px-4 rounded-lg bg-[#1d4ed8] text-white text-[13px] font-medium"
          >
            Insert chart
          </button>
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 8. Typography Depth & Global Styles Modal */
export function TypographyModal({
  open,
  onClose,
  onApplyParagraphSpacing,
  onApplyLetterSpacing,
  onApplyUnderlineStyle,
  onToggleSmallCaps,
  onUpdateGlobalStyle,
}: {
  open: boolean;
  onClose: () => void;
  onApplyParagraphSpacing: (before: string | null, after: string | null) => void;
  onApplyLetterSpacing: (val: string | null) => void;
  onApplyUnderlineStyle: (style: 'solid' | 'double' | 'dotted' | 'wavy' | null) => void;
  onToggleSmallCaps: () => void;
  onUpdateGlobalStyle: (tag: 'p' | 'h1' | 'h2' | 'h3' | 'h4') => void;
}) {
  const [spaceBefore, setSpaceBefore] = useState('0pt');
  const [spaceAfter, setSpaceAfter] = useState('8pt');
  const [tracking, setTracking] = useState('0px');

  return (
    <RefModalFrame open={open} title="Typography & global styles" maxWidth="max-w-md" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] text-[#5c6475] mb-1">Space before</label>
            <select
              value={spaceBefore}
              onChange={(e) => setSpaceBefore(e.target.value)}
              className="w-full h-9 px-2 text-[12.5px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
            >
              {['0pt', '4pt', '8pt', '12pt', '18pt', '24pt'].map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] text-[#5c6475] mb-1">Space after</label>
            <select
              value={spaceAfter}
              onChange={(e) => setSpaceAfter(e.target.value)}
              className="w-full h-9 px-2 text-[12.5px] rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
            >
              {['0pt', '4pt', '8pt', '12pt', '18pt', '24pt'].map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onApplyParagraphSpacing(spaceBefore, spaceAfter)}
          className="w-full h-8 rounded-md bg-[#f4f5f7] dark:bg-[#0e1117] hover:bg-[#e2e5eb] dark:hover:bg-[#1f2633] text-[12.5px] font-medium"
        >
          Apply paragraph spacing
        </button>

        <div className="pt-2 border-t border-[#e2e5eb] dark:border-[#262d3b] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[12px] text-[#5c6475]">Letter spacing (tracking)</label>
            <select
              value={tracking}
              onChange={(e) => {
                setTracking(e.target.value);
                onApplyLetterSpacing(e.target.value === '0px' ? null : e.target.value);
              }}
              className="h-8 px-2 text-[12px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117]"
            >
              {['-0.5px', '0px', '0.5px', '1px', '2px', '3px'].map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['solid', 'double', 'dotted', 'wavy'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onApplyUnderlineStyle(s)}
                style={{ textDecorationLine: 'underline', textDecorationStyle: s }}
                className="h-8 px-2.5 rounded border border-[#e2e5eb] dark:border-[#262d3b] text-[12px] capitalize"
              >
                {s}
              </button>
            ))}
            <button
              type="button"
              onClick={onToggleSmallCaps}
              className="h-8 px-2.5 rounded border border-[#e2e5eb] dark:border-[#262d3b] text-[12px] uppercase tracking-wider"
            >
              Small Caps
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-[#e2e5eb] dark:border-[#262d3b] space-y-2">
          <p className="text-[12px] text-[#5c6475]">
            Update document-wide style from current selection:
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {(['p', 'h1', 'h2', 'h3', 'h4'] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onUpdateGlobalStyle(tag)}
                className="h-8 rounded bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] text-[12px] font-semibold uppercase"
              >
                {tag === 'p' ? 'Body' : tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </RefModalFrame>
  );
}

/* 9. Offline Backup Bundle Export/Import Modal */
export function BackupModal({
  open,
  docs,
  onClose,
  onImportBundle,
}: {
  open: boolean;
  docs: FolioDocument[];
  onClose: () => void;
  onImportBundle: (docs: FolioDocument[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const exportBundle = () => {
    const payload = JSON.stringify({ app: 'Folio', version: 2, exportedAt: Date.now(), docs }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `folio-backup-${new Date().toISOString().slice(0, 10)}.folio.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <RefModalFrame open={open} title="Offline backup & sync bundle" maxWidth="max-w-sm" onClose={onClose}>
      <div className="space-y-3">
        <p className="text-[12.5px] text-[#5c6475] dark:text-[#94a3b8]">
          All {docs.length} document{docs.length === 1 ? '' : 's'} are mirrored automatically to IndexedDB and localStorage. Export a portable backup bundle to move across devices.
        </p>
        <button
          type="button"
          onClick={exportBundle}
          className="w-full h-10 rounded-lg bg-[#1d4ed8] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          Download .folio.json backup
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full h-10 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
        >
          <Upload className="w-4 h-4" />
          Restore from backup file
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.folio.json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const parsed = JSON.parse(await file.text()) as { docs?: FolioDocument[] };
              if (Array.isArray(parsed.docs) && parsed.docs.length > 0) {
                onImportBundle(parsed.docs);
                onClose();
              }
            } catch {
              // ignore invalid json
            }
            e.target.value = '';
          }}
        />
      </div>
    </RefModalFrame>
  );
}
