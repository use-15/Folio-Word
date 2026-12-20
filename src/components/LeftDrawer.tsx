import { useMemo, useRef, useState } from 'react';
import {
  Copy,
  FilePlus2,
  GitCompare,
  HardDriveDownload,
  History,
  ListTree,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { DocumentSnapshot, FolioDocument, LeftDrawerTab, PageSetup } from '../types/editor';
import type { HeadingOutlineItem } from '../lib/editorActions';
import { DOCUMENT_TEMPLATES, type DocumentTemplate } from '../lib/templates';
import { formatDateTime } from '../lib/storage';

interface LeftDrawerProps {
  open: boolean;
  tab: LeftDrawerTab;
  onTabChange: (tab: LeftDrawerTab) => void;
  onClose: () => void;
  docs: FolioDocument[];
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  onCreateBlank: () => void;
  onUseTemplate: (tpl: DocumentTemplate) => void;
  onDuplicateDoc: (id: string) => void;
  onDeleteDoc: (id: string) => void;
  onToggleStarDoc: (id: string) => void;
  onImportFile: (file: File) => void;
  headings: HeadingOutlineItem[];
  activeHeadingId?: string | null;
  onJumpToHeading: (pos: number) => void;
  pageCount: number;
  currentPage: number;
  plainText: string;
  pageSetup?: PageSetup;
  onSelectPage: (page: number) => void;
  onJumpToSearchText: (query: string, matchIndex: number) => void;
  snapshots: DocumentSnapshot[];
  onSaveSnapshot: (label: string) => void;
  onRestoreSnapshot: (snap: DocumentSnapshot) => void;
  onDiffSnapshot?: (snap: DocumentSnapshot) => void;
  onOpenBackup?: () => void;
}

export function LeftDrawer(props: LeftDrawerProps) {
  const { open, tab, onTabChange, onClose } = props;
  const [search, setSearch] = useState('');
  const [docSearch, setDocSearch] = useState('');
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const searchMatches = useMemo(() => {
    const q = docSearch.trim();
    if (q.length < 2) return [];
    const lines = props.plainText.split('\n');
    const results: Array<{ idx: number; snippet: string }> = [];
    const lowerQ = q.toLowerCase();
    let count = 0;
    for (const line of lines) {
      const pos = line.toLowerCase().indexOf(lowerQ);
      if (pos !== -1) {
        const start = Math.max(0, pos - 24);
        const end = Math.min(line.length, pos + q.length + 42);
        results.push({ idx: count, snippet: (start > 0 ? '…' : '') + line.slice(start, end) + (end < line.length ? '…' : '') });
        count++;
        if (results.length >= 40) break;
      }
    }
    return results;
  }, [docSearch, props.plainText]);

  if (!open) return null;

  const filteredDocs = props.docs
    .filter((d) => d.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (a.metadata.starred !== b.metadata.starred) {
        return a.metadata.starred ? -1 : 1;
      }
      return b.metadata.updatedAt - a.metadata.updatedAt;
    });

  const tabs: Array<{ id: LeftDrawerTab; label: string }> = [
    { id: 'outline', label: 'Headings' },
    { id: 'pages', label: 'Pages' },
    { id: 'search', label: 'Results' },
    { id: 'documents', label: 'Files' },
    { id: 'templates', label: 'Templates' },
    { id: 'history', label: 'History' },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className="no-print lg:hidden fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]"
      />

      <aside
        aria-label="Navigation pane"
        className="no-print fixed lg:static inset-y-0 left-0 z-40 w-[264px] max-w-[88vw] bg-white dark:bg-[#1A1D24] border-r border-[#D9DDE3] dark:border-[#2A2F3A] flex flex-col shrink-0 shadow-xl lg:shadow-none transition-colors"
      >
        <div className="shrink-0">
          <div className="flex items-center justify-between px-3 py-2 bg-[#F8F9FA] dark:bg-[#14161A] border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
            <h2 className="text-[13px] font-semibold text-[#252525] dark:text-[#ECEEF2]">
              Navigation
            </h2>
            <button
              type="button"
              aria-label="Close navigation pane"
              onClick={onClose}
              className="w-6 h-6 rounded-[4px] inline-flex items-center justify-center text-[#666666] hover:bg-[#E8EAED] dark:hover:bg-[#262B36]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {(tab === 'outline' || tab === 'pages' || tab === 'search') && (
            <div className="p-2 border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-[#666666] absolute left-2.5 pointer-events-none" />
                <input
                  type="search"
                  value={docSearch}
                  onChange={(e) => {
                    setDocSearch(e.target.value);
                    if (e.target.value.trim().length > 0 && tab !== 'search') {
                      onTabChange('search');
                    }
                  }}
                  placeholder="Search document..."
                  aria-label="Search document"
                  className="w-full h-7 pl-8 pr-2 text-[12px] bg-[#F8F9FA] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[#252525] dark:text-[#ECEEF2] placeholder:text-[#666666] focus:outline-none focus:border-[#1565C0]"
                />
              </div>
            </div>
          )}

          <div className="flex items-center overflow-x-auto no-scrollbar border-b border-[#D9DDE3] dark:border-[#2A2F3A] text-[11.5px] font-medium">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-selected={tab === item.id}
                onClick={() => onTabChange(item.id)}
                className={`relative flex-1 min-w-fit px-2.5 py-1.5 whitespace-nowrap transition-colors shrink-0 border-b-2 ${
                  tab === item.id
                    ? 'text-[#8B0000] dark:text-[#FCA5A5] font-semibold border-[#8B0000] bg-[#FBEAEA]/30 dark:bg-[#4A1C1C]/35'
                    : 'text-[#666666] dark:text-[#9AA3B2] hover:text-[#252525] dark:hover:text-[#ECEEF2] border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {tab === 'outline' && (
            <div>
              {props.headings.length === 0 ? (
                <div className="text-center py-8 px-2">
                  <ListTree className="w-6 h-6 text-[#9AA3B2] mx-auto mb-2" />
                  <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2]">
                    Apply Heading 1–4 styles to navigate sections automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {props.headings.map((h) => {
                    const isCurrent = props.activeHeadingId === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => props.onJumpToHeading(h.pos)}
                        style={{ paddingLeft: `${8 + (h.level - 1) * 12}px` }}
                        className={`w-full text-left py-1.5 pr-2 rounded-[4px] text-[12px] truncate transition-colors ${
                          isCurrent
                            ? 'bg-[#FBEAEA] dark:bg-[#3A1919] text-[#650000] dark:text-[#FCA5A5] font-semibold'
                            : 'text-[#252525] dark:text-[#CBD5E1] hover:bg-[#F8F9FA] dark:hover:bg-[#162235] hover:text-[#1565C0]'
                        }`}
                      >
                        {h.text}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'pages' && (
            <div className="grid grid-cols-2 gap-2.5">
              {Array.from({ length: Math.max(1, props.pageCount) }).map((_, i) => {
                const pageNum = i + 1;
                const active = props.currentPage === pageNum;
                const chunkStart = Math.floor((props.plainText.length * i) / Math.max(1, props.pageCount));
                const excerpt = props.plainText.slice(chunkStart, chunkStart + 130).trim();
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => props.onSelectPage(pageNum)}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-colors ${
                      active
                        ? 'border-[#8B0000] bg-[#FBEAEA]/60 dark:bg-[#3A1919]'
                        : 'border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0]'
                    }`}
                  >
                    <div
                      style={{
                        aspectRatio: props.pageSetup
                          ? `${props.pageSetup.orientation === 'landscape' ? props.pageSetup.heightIn : props.pageSetup.widthIn} / ${props.pageSetup.orientation === 'landscape' ? props.pageSetup.widthIn : props.pageSetup.heightIn}`
                          : '210 / 297',
                      }}
                      className="w-full bg-white rounded-[2px] border border-[#D9DDE3] p-1.5 text-[5.5px] leading-tight text-[#666666] overflow-hidden text-left shadow-xs"
                    >
                      {excerpt || 'Blank page'}
                    </div>
                    <span className={`text-[11px] font-mono tabular-nums ${active ? 'text-[#8B0000] font-bold' : 'text-[#666666]'}`}>
                      {pageNum}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'search' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#666666] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Search document…"
                  className="w-full h-8 pl-8 pr-2.5 text-[12.5px] bg-[#F8F9FB] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded"
                />
              </div>
              {docSearch.trim().length < 2 ? (
                <p className="text-[12px] text-[#666666] text-center py-6">
                  Type at least 2 characters to search headings and body text.
                </p>
              ) : searchMatches.length === 0 ? (
                <p className="text-[12px] text-[#666666] text-center py-6">
                  No matches found for “{docSearch}”.
                </p>
              ) : (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-[#1565C0]">
                    {searchMatches.length} result{searchMatches.length === 1 ? '' : 's'}
                  </div>
                  {searchMatches.map((m) => (
                    <button
                      key={m.idx}
                      type="button"
                      onClick={() => props.onJumpToSearchText(docSearch.trim(), m.idx)}
                      className="w-full p-2 rounded border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0] hover:bg-[#EAF3FC]/50 text-left text-[12px] leading-snug"
                    >
                      {m.snippet}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'documents' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={props.onCreateBlank}
                  className="flex-1 h-8 px-2.5 rounded bg-[#8B0000] hover:bg-[#A61919] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  New
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-2.5 rounded border border-[#1565C0]/40 text-[#1565C0] text-[12px] font-medium inline-flex items-center gap-1 hover:bg-[#EAF3FC]"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import
                </button>
                {props.onOpenBackup && (
                  <button
                    type="button"
                    title="Backup bundle"
                    onClick={props.onOpenBackup}
                    className="h-8 w-8 rounded border border-[#D9DDE3] dark:border-[#2A2F3A] inline-flex items-center justify-center hover:bg-[#F3F4F6]"
                  >
                    <HardDriveDownload className="w-3.5 h-3.5" />
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".docx,.html,.htm,.md,.markdown,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) props.onImportFile(file);
                    e.target.value = '';
                  }}
                />
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9AA3B2] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter files…"
                  className="w-full h-8 pl-8 pr-2.5 text-[12px] bg-[#F8F9FB] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded"
                />
              </div>

              <div className="space-y-1">
                {filteredDocs.map((doc) => {
                  const isActive = doc.id === props.activeDocId;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => props.onSelectDoc(doc.id)}
                      className={`group rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#FBEAEA] dark:bg-[#3A1919]'
                          : 'hover:bg-[#F3F4F6] dark:hover:bg-[#232732]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className={`text-[12.5px] font-medium truncate ${isActive ? 'text-[#8B0000] dark:text-[#FCA5A5]' : ''}`}>
                            {doc.title}
                          </div>
                          <div className="text-[11px] text-[#666666] tabular-nums mt-0.5">
                            {formatDateTime(doc.metadata.updatedAt)}
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={doc.metadata.starred ? 'Unstar' : 'Star'}
                          onClick={(e) => {
                            e.stopPropagation();
                            props.onToggleStarDoc(doc.id);
                          }}
                          className="p-1 text-[#9AA3B2] hover:text-[#FFC107]"
                        >
                          <Star className={`w-3.5 h-3.5 ${doc.metadata.starred ? 'fill-[#FFC107] text-[#FFC107]' : ''}`} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1.5 opacity-80 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            props.onDuplicateDoc(doc.id);
                          }}
                          className="text-[11px] text-[#666666] hover:text-[#1565C0] inline-flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          Copy
                        </button>
                        {props.docs.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              props.onDeleteDoc(doc.id);
                            }}
                            className="text-[11px] text-[#8B0000] hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'templates' && (
            <div className="space-y-2">
              {DOCUMENT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => props.onUseTemplate(tpl)}
                  className="w-full text-left p-2.5 rounded-lg border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0] hover:bg-[#EAF3FC]/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold">{tpl.name}</span>
                    <span className="text-[10.5px] text-[#1565C0] font-medium">{tpl.category}</span>
                  </div>
                  <p className="text-[11.5px] text-[#666666] mt-0.5 leading-snug">{tpl.description}</p>
                </button>
              ))}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={snapshotLabel}
                  onChange={(e) => setSnapshotLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      props.onSaveSnapshot(snapshotLabel.trim() || 'Checkpoint');
                      setSnapshotLabel('');
                    }
                  }}
                  placeholder="Checkpoint label"
                  className="flex-1 min-w-0 h-8 px-2 text-[12px] bg-[#F8F9FB] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded"
                />
                <button
                  type="button"
                  onClick={() => {
                    props.onSaveSnapshot(snapshotLabel.trim() || 'Checkpoint');
                    setSnapshotLabel('');
                  }}
                  className="h-8 px-2.5 rounded bg-[#8B0000] text-white text-[12px] font-medium"
                >
                  Save
                </button>
              </div>

              {props.snapshots.length === 0 ? (
                <div className="text-center py-8 px-2">
                  <History className="w-6 h-6 text-[#9AA3B2] mx-auto mb-2" />
                  <p className="text-[12px] text-[#666666]">Save checkpoints to compare or restore earlier versions.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {props.snapshots.map((snap) => (
                    <div key={snap.id} className="p-2.5 rounded-lg border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A]">
                      <div className="text-[12.5px] font-medium truncate">{snap.label}</div>
                      <div className="text-[11px] text-[#666666] tabular-nums mt-0.5">
                        {formatDateTime(snap.createdAt)} · {snap.wordCount} words
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <button
                          type="button"
                          onClick={() => props.onRestoreSnapshot(snap)}
                          className="text-[11.5px] font-medium text-[#1565C0] hover:underline inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore
                        </button>
                        {props.onDiffSnapshot && (
                          <button
                            type="button"
                            onClick={() => props.onDiffSnapshot?.(snap)}
                            className="text-[11.5px] text-[#666666] hover:text-[#8B0000] inline-flex items-center gap-1"
                          >
                            <GitCompare className="w-3 h-3" />
                            Diff
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
