import { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { Download, Printer, Upload, X } from 'lucide-react';
import {
  MARGIN_PRESETS,
  PAGE_BG_SWATCHES,
  PAPER_SIZES,
  SYMBOL_CATEGORIES,
  type DocumentStats,
  type HeaderFooterConfig,
  type PageSetup,
} from '../types/editor';

function ModalFrame({
  open,
  title,
  maxWidth = 'max-w-md',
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
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-xl bg-white border border-[#e2e5eb] shadow-2xl animate-pop-in`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e2e5eb] shrink-0">
          <h2 className="text-[15px] font-semibold text-[#141821]">{title}</h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="w-8 h-8 -mr-1.5 rounded-md inline-flex items-center justify-center text-[#5c6475] hover:bg-[#f0f2f5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

/* 1. Hyperlink Modal */
export function LinkModal({
  open,
  initialUrl,
  onClose,
  onApply,
  onRemove,
}: {
  open: boolean;
  initialUrl: string;
  onClose: () => void;
  onApply: (url: string) => void;
  onRemove: () => void;
}) {
  const [url, setUrl] = useState(initialUrl);
  useEffect(() => {
    setUrl(initialUrl);
  }, [initialUrl, open]);

  return (
    <ModalFrame open={open} title="Insert hyperlink" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] mb-1">
            Destination URL
          </label>
          <input
            type="url"
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && url.trim()) {
                onApply(url.trim());
                onClose();
              }
            }}
            placeholder="https://example.com"
            className="w-full h-9 px-3 text-[13.5px] border border-[#e2e5eb] rounded-lg focus:outline-none focus:border-[#1d4ed8]"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div>
            {initialUrl && (
              <button
                type="button"
                onClick={() => {
                  onRemove();
                  onClose();
                }}
                className="h-9 px-3 rounded-lg text-[13px] font-medium text-[#dc2626] hover:bg-[#fef2f2]"
              >
                Remove link
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3.5 rounded-lg text-[13px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!url.trim()}
              onClick={() => {
                onApply(url.trim());
                onClose();
              }}
              className="h-9 px-4 rounded-lg text-[13px] font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af] disabled:opacity-40"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}

/* 2. Image Insert Modal */
export function ImageModal({
  open,
  onClose,
  onInsert,
}: {
  open: boolean;
  onClose: () => void;
  onInsert: (opts: { src: string; alt: string; width: string; align: 'left' | 'center' | 'right' }) => void;
}) {
  const [src, setSrc] = useState('');
  const [alt, setAlt] = useState('');
  const [width, setWidth] = useState('75%');
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('center');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setSrc('');
      setAlt('');
      setWidth('75%');
      setAlign('center');
    }
  }, [open]);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSrc(reader.result);
        if (!alt) setAlt(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModalFrame open={open} title="Insert image" onClose={onClose}>
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full h-24 rounded-lg border border-dashed border-[#cbd2dc] bg-[#f8f9fb] hover:border-[#1d4ed8] flex flex-col items-center justify-center gap-1.5 text-[13px] text-[#374151] transition-colors"
        >
          <Upload className="w-5 h-5 text-[#5c6475]" />
          <span>Choose image file from device</span>
          <span className="text-[11px] text-[#5c6475]">PNG, JPG, WebP, GIF</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />

        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] mb-1">
            Or paste image URL
          </label>
          <input
            type="url"
            value={src.startsWith('data:') ? '' : src}
            onChange={(e) => setSrc(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="w-full h-9 px-3 text-[13px] border border-[#e2e5eb] rounded-lg"
          />
          {src.startsWith('data:') && (
            <p className="text-[11.5px] text-[#15803d] mt-1">Local image ready to insert.</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#5c6475] mb-1">Alt text</label>
            <input
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Describe image"
              className="w-full h-9 px-3 text-[13px] border border-[#e2e5eb] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#5c6475] mb-1">Width</label>
            <select
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="w-full h-9 px-2.5 text-[13px] border border-[#e2e5eb] rounded-lg bg-white"
            >
              <option value="25%">25% (Small)</option>
              <option value="50%">50% (Medium)</option>
              <option value="75%">75% (Large)</option>
              <option value="100%">100% (Full width)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] mb-1.5">Alignment</label>
          <div className="grid grid-cols-3 gap-1.5">
            {(['left', 'center', 'right'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAlign(a)}
                className={`h-8 rounded-md text-[12.5px] font-medium capitalize border ${
                  align === a
                    ? 'bg-[#eff4ff] text-[#1d4ed8] border-[#bfdbfe]'
                    : 'bg-white text-[#374151] border-[#e2e5eb]'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg text-[13px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!src.trim()}
            onClick={() => {
              onInsert({ src: src.trim(), alt: alt.trim() || 'Image', width, align });
              onClose();
            }}
            className="h-9 px-4 rounded-lg text-[13px] font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af] disabled:opacity-40"
          >
            Insert image
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

/* 3. Special Characters & Symbols Picker */
export function SymbolsModal({
  open,
  onClose,
  onInsert,
}: {
  open: boolean;
  onClose: () => void;
  onInsert: (symbol: string) => void;
}) {
  const [filter, setFilter] = useState(SYMBOL_CATEGORIES[0].name);
  const category = SYMBOL_CATEGORIES.find((c) => c.name === filter) || SYMBOL_CATEGORIES[0];

  return (
    <ModalFrame open={open} title="Special characters & symbols" maxWidth="max-w-lg" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {SYMBOL_CATEGORIES.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setFilter(c.name)}
              className={`h-8 px-2.5 rounded-md text-[12px] font-medium transition-colors ${
                filter === c.name
                  ? 'bg-[#eff4ff] text-[#1d4ed8]'
                  : 'bg-[#f4f5f7] text-[#374151] hover:text-[#141821]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
          {category.symbols.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => {
                onInsert(sym);
                onClose();
              }}
              className="h-11 rounded-lg border border-[#e2e5eb] bg-white hover:bg-[#eff4ff] hover:border-[#1d4ed8] text-[16px] text-[#141821] transition-colors"
            >
              {sym}
            </button>
          ))}
        </div>
      </div>
    </ModalFrame>
  );
}

/* 4. Page Setup & Watermark Modal */
export function PageSetupModal({
  open,
  pageSetup,
  onClose,
  onChange,
}: {
  open: boolean;
  pageSetup: PageSetup;
  onClose: () => void;
  onChange: (next: PageSetup) => void;
}) {
  const [draft, setDraft] = useState<PageSetup>(pageSetup);
  useEffect(() => {
    setDraft(pageSetup);
  }, [pageSetup, open]);

  const updateMargin = (side: keyof PageSetup['marginsIn'], value: string) => {
    const num = Math.max(0.25, Math.min(2.5, parseFloat(value) || 0.75));
    setDraft((prev) => ({ ...prev, marginsIn: { ...prev.marginsIn, [side]: num } }));
  };

  return (
    <ModalFrame open={open} title="Page setup & watermark" maxWidth="max-w-lg" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#5c6475] mb-1">Paper size</label>
            <select
              value={draft.size}
              onChange={(e) => {
                const spec = PAPER_SIZES.find((p) => p.id === e.target.value);
                if (spec) {
                  setDraft((prev) => ({
                    ...prev,
                    size: spec.id,
                    widthIn: spec.widthIn,
                    heightIn: spec.heightIn,
                  }));
                }
              }}
              className="w-full h-9 px-2.5 text-[13px] border border-[#e2e5eb] rounded-lg bg-white"
            >
              {PAPER_SIZES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.dims})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#5c6475] mb-1">Orientation</label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['portrait', 'landscape'] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, orientation: o }))}
                  className={`h-9 rounded-lg text-[12.5px] font-medium capitalize border ${
                    draft.orientation === o
                      ? 'bg-[#eff4ff] text-[#1d4ed8] border-[#bfdbfe]'
                      : 'bg-white text-[#374151] border-[#e2e5eb]'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-medium text-[#5c6475]">Margins (inches)</label>
            <div className="flex gap-1">
              {MARGIN_PRESETS.slice(0, 3).map((mp) => (
                <button
                  key={mp.id}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, marginsIn: mp.margins }))}
                  className="text-[11px] px-2 py-0.5 rounded bg-[#f4f5f7] hover:bg-[#e2e5eb] text-[#374151]"
                >
                  {mp.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
              <div key={side}>
                <span className="block text-[11px] text-[#5c6475] capitalize mb-0.5">{side}</span>
                <input
                  type="number"
                  step="0.05"
                  min="0.25"
                  max="2.5"
                  value={draft.marginsIn[side]}
                  onChange={(e) => updateMargin(side, e.target.value)}
                  className="w-full h-8 px-2 text-[12.5px] font-mono tabular-nums border border-[#e2e5eb] rounded-md"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#5c6475] mb-1.5">Page color</label>
            <div className="flex gap-1.5">
              {PAGE_BG_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  onClick={() => setDraft((prev) => ({ ...prev, backgroundColor: sw.hex }))}
                  style={{ backgroundColor: sw.hex }}
                  className={`w-8 h-8 rounded-md border ${
                    draft.backgroundColor === sw.hex ? 'border-[#1d4ed8] ring-2 ring-[#bfdbfe]' : 'border-[#cbd2dc]'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-[13px] text-[#141821] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.pageBorder}
                onChange={(e) => setDraft((prev) => ({ ...prev, pageBorder: e.target.checked }))}
                className="accent-[#1d4ed8] w-4 h-4"
              />
              Formal page border
            </label>
          </div>
        </div>

        {/* Watermark section */}
        <div className="p-3 rounded-lg bg-[#f8f9fb] border border-[#e2e5eb] space-y-2.5">
          <label className="flex items-center justify-between text-[13px] font-medium text-[#141821] cursor-pointer">
            <span>Background watermark</span>
            <input
              type="checkbox"
              checked={draft.watermark.enabled}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  watermark: { ...prev.watermark, enabled: e.target.checked },
                }))
              }
              className="accent-[#1d4ed8] w-4 h-4"
            />
          </label>
          {draft.watermark.enabled && (
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={draft.watermark.text}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    watermark: { ...prev.watermark, text: e.target.value },
                  }))
                }
                placeholder="DRAFT"
                className="col-span-2 h-8 px-2.5 text-[12.5px] bg-white border border-[#e2e5eb] rounded-md"
              />
              <select
                value={String(draft.watermark.opacity)}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    watermark: { ...prev.watermark, opacity: parseFloat(e.target.value) },
                  }))
                }
                className="h-8 px-2 text-[12px] bg-white border border-[#e2e5eb] rounded-md"
              >
                <option value="0.06">Light</option>
                <option value="0.1">Medium</option>
                <option value="0.18">Bold</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg text-[13px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onChange(draft);
              onClose();
            }}
            className="h-9 px-4 rounded-lg text-[13px] font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af]"
          >
            Apply layout
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

/* 5. Header & Footer Modal */
export function HeaderFooterModal({
  open,
  config,
  docTitle,
  onClose,
  onChange,
}: {
  open: boolean;
  config: HeaderFooterConfig;
  docTitle: string;
  onClose: () => void;
  onChange: (next: HeaderFooterConfig) => void;
}) {
  const [draft, setDraft] = useState<HeaderFooterConfig>(config);
  useEffect(() => {
    setDraft(config);
  }, [config, open]);

  return (
    <ModalFrame open={open} title="Headers, footers & page numbers" onClose={onClose}>
      <div className="space-y-4">
        <label className="flex items-center justify-between text-[13px] font-medium text-[#141821] cursor-pointer">
          <span>Show header and footer</span>
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => setDraft((prev) => ({ ...prev, enabled: e.target.checked }))}
            className="accent-[#1d4ed8] w-4 h-4"
          />
        </label>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[12px] font-medium text-[#5c6475]">Header text</label>
            <div className="flex gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, enabled: true, headerText: docTitle }))}
                className="text-[#1d4ed8] hover:underline"
              >
                + Title
              </button>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    enabled: true,
                    headerText: prev.headerText
                      ? `${prev.headerText} · ${new Date().toLocaleDateString()}`
                      : new Date().toLocaleDateString(),
                  }))
                }
                className="text-[#1d4ed8] hover:underline"
              >
                + Date
              </button>
            </div>
          </div>
          <input
            type="text"
            value={draft.headerText}
            onChange={(e) => setDraft((prev) => ({ ...prev, headerText: e.target.value }))}
            placeholder="Optional running header"
            className="w-full h-9 px-3 text-[13px] border border-[#e2e5eb] rounded-lg"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#5c6475] mb-1">Footer text</label>
          <input
            type="text"
            value={draft.footerText}
            onChange={(e) => setDraft((prev) => ({ ...prev, footerText: e.target.value }))}
            placeholder="Confidential, company name, or notes"
            className="w-full h-9 px-3 text-[13px] border border-[#e2e5eb] rounded-lg"
          />
        </div>

        <div className="p-3 rounded-lg bg-[#f8f9fb] border border-[#e2e5eb] space-y-2.5">
          <label className="flex items-center justify-between text-[12.5px] text-[#141821] cursor-pointer">
            <span>Show automatic page numbers</span>
            <input
              type="checkbox"
              checked={draft.showPageNumbers}
              onChange={(e) => setDraft((prev) => ({ ...prev, showPageNumbers: e.target.checked }))}
              className="accent-[#1d4ed8] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between text-[12.5px] text-[#141821] cursor-pointer">
            <span>Different first page</span>
            <input
              type="checkbox"
              checked={draft.differentFirstPage}
              onChange={(e) => setDraft((prev) => ({ ...prev, differentFirstPage: e.target.checked }))}
              className="accent-[#1d4ed8] w-4 h-4"
            />
          </label>
          {draft.showPageNumbers && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <select
                value={draft.pageNumberFormat}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    pageNumberFormat: e.target.value as 'page' | 'pageOfTotal',
                  }))
                }
                className="h-8 px-2 text-[12px] bg-white border border-[#e2e5eb] rounded-md"
              >
                <option value="pageOfTotal">Page 1 of N</option>
                <option value="page">Page 1</option>
              </select>
              <select
                value={draft.pageNumberPosition}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    pageNumberPosition: e.target.value as 'left' | 'center' | 'right',
                  }))
                }
                className="h-8 px-2 text-[12px] bg-white border border-[#e2e5eb] rounded-md"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg text-[13px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onChange(draft);
              onClose();
            }}
            className="h-9 px-4 rounded-lg text-[13px] font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af]"
          >
            Save
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

/* 6. Readability & Stats Modal */
export function StatsModal({
  open,
  stats,
  onClose,
}: {
  open: boolean;
  stats: DocumentStats;
  onClose: () => void;
}) {
  const rows = [
    { label: 'Words', value: stats.words },
    { label: 'Characters (with spaces)', value: stats.characters },
    { label: 'Characters (no spaces)', value: stats.charactersNoSpaces },
    { label: 'Paragraphs', value: stats.paragraphs },
    { label: 'Sentences', value: stats.sentences },
    { label: 'Estimated pages', value: stats.estimatedPages },
    { label: 'Reading time', value: stats.readingMinutes ? `${stats.readingMinutes} min` : '—' },
    { label: 'Speaking time', value: stats.speakingMinutes ? `${stats.speakingMinutes} min` : '—' },
    { label: 'Readability level', value: stats.readingGrade },
  ];

  return (
    <ModalFrame open={open} title="Document statistics" onClose={onClose}>
      <div className="divide-y divide-[#eef0f4]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between py-2.5 text-[13.5px]">
            <span className="text-[#5c6475]">{r.label}</span>
            <span className="font-mono tabular-nums font-semibold text-[#141821]">{r.value}</span>
          </div>
        ))}
      </div>
    </ModalFrame>
  );
}

/* 7. Keyboard Shortcuts Modal */
export function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const groups = [
    {
      title: 'Formatting',
      items: [
        ['Bold / Italic / Underline', 'Ctrl/Cmd + B / I / U'],
        ['Subscript / Superscript', 'Ctrl/Cmd + , / .'],
        ['Clear formatting', 'Ctrl/Cmd + \\'],
        ['Normal / Heading 1–4', 'Ctrl/Cmd + Alt + 0–4'],
      ],
    },
    {
      title: 'Editing & Navigation',
      items: [
        ['Undo / Redo', 'Ctrl/Cmd + Z / Y'],
        ['Find & Replace', 'Ctrl/Cmd + F'],
        ['Save checkpoint', 'Ctrl/Cmd + S'],
        ['Insert link', 'Ctrl/Cmd + K'],
        ['Print / PDF', 'Ctrl/Cmd + P'],
        ['Keyboard shortcuts', 'Ctrl/Cmd + /'],
      ],
    },
  ];

  return (
    <ModalFrame open={open} title="Keyboard shortcuts" onClose={onClose}>
      <div className="space-y-5">
        {groups.map((g) => (
          <div key={g.title}>
            <h3 className="text-[12px] font-semibold text-[#5c6475] mb-2">{g.title}</h3>
            <div className="divide-y divide-[#eef0f4]">
              {g.items.map(([label, keys]) => (
                <div key={label} className="flex items-center justify-between py-2 text-[13px]">
                  <span className="text-[#141821]">{label}</span>
                  <kbd className="font-mono text-[11.5px] px-2 py-0.5 rounded bg-[#f4f5f7] border border-[#e2e5eb] text-[#374151]">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ModalFrame>
  );
}

/* 8. Print Preview & Multi-Format Export Modal */
export function PrintPreviewModal({
  open,
  title,
  bodyHtml,
  pageSetup,
  headerFooter,
  estimatedPages,
  onClose,
  onPrint,
  onExportDocx,
  onExportHtml,
  onExportMarkdown,
  onExportText,
}: {
  open: boolean;
  title: string;
  bodyHtml: string;
  pageSetup: PageSetup;
  headerFooter: HeaderFooterConfig;
  estimatedPages: number;
  onClose: () => void;
  onPrint: () => void;
  onExportDocx: () => void;
  onExportHtml: () => void;
  onExportMarkdown: () => void;
  onExportText: () => void;
}) {
  return (
    <ModalFrame open={open} title={`Print preview — ${title}`} maxWidth="max-w-3xl" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e2e5eb]">
          <div className="text-[12px] text-[#5c6475] font-mono tabular-nums">
            {PAPER_SIZES.find((p) => p.id === pageSetup.size)?.label} · {pageSetup.orientation} · Est. {estimatedPages} {estimatedPages === 1 ? 'page' : 'pages'}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onExportDocx}
              className="h-8 px-3 rounded-md border border-[#e2e5eb] text-[12px] font-medium text-[#141821] hover:bg-[#f4f5f7] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#1d4ed8]" />
              .docx
            </button>
            <button
              type="button"
              onClick={onExportHtml}
              className="h-8 px-2.5 rounded-md border border-[#e2e5eb] text-[12px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
            >
              .html
            </button>
            <button
              type="button"
              onClick={onExportMarkdown}
              className="h-8 px-2.5 rounded-md border border-[#e2e5eb] text-[12px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
            >
              .md
            </button>
            <button
              type="button"
              onClick={onExportText}
              className="h-8 px-2.5 rounded-md border border-[#e2e5eb] text-[12px] font-medium text-[#374151] hover:bg-[#f4f5f7]"
            >
              .txt
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                window.setTimeout(onPrint, 120);
              }}
              className="h-8 px-3.5 rounded-md bg-[#1d4ed8] text-white text-[12px] font-medium hover:bg-[#1e40af] inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        <div className="bg-[#f4f5f7] p-4 sm:p-6 rounded-lg overflow-auto max-h-[58vh]">
          <div
            style={{
              backgroundColor: pageSetup.backgroundColor,
              border: pageSetup.pageBorder ? '1.5px solid #94a3b8' : '1px solid #e2e5eb',
            }}
            className="mx-auto max-w-[620px] min-h-[420px] p-8 sm:p-10 shadow-md relative"
          >
            {pageSetup.watermark.enabled && pageSetup.watermark.text && (
              <div
                style={{
                  opacity: pageSetup.watermark.opacity,
                  transform: `translate(-50%, -50%) rotate(${pageSetup.watermark.angle}deg)`,
                }}
                className="pointer-events-none select-none absolute top-1/2 left-1/2 text-[52px] font-bold tracking-widest text-[#141821] whitespace-nowrap"
              >
                {pageSetup.watermark.text}
              </div>
            )}

            {headerFooter.enabled && headerFooter.headerText && (
              <div className="text-[11px] text-[#5c6475] pb-2 mb-4 border-b border-[#e2e5eb] flex justify-between">
                <span>{headerFooter.headerText}</span>
              </div>
            )}

            <div
              className="folio-prose text-[10pt]"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(bodyHtml) }}
            />

            {headerFooter.enabled && (headerFooter.footerText || headerFooter.showPageNumbers) && (
              <div className="text-[11px] text-[#5c6475] pt-2 mt-6 border-t border-[#e2e5eb] flex items-center justify-between">
                <span>{headerFooter.footerText}</span>
                {headerFooter.showPageNumbers && (
                  <span className="font-mono tabular-nums">
                    Page 1{headerFooter.pageNumberFormat === 'pageOfTotal' ? ` of ${estimatedPages}` : ''}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}
