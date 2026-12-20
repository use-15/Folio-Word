import { useRef, useState } from 'react';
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
import type { DocumentSnapshot, FolioDocument, LeftDrawerTab } from '../types/editor';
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
  snapshots: DocumentSnapshot[];
  onSaveSnapshot: (label: string) => void;
  onRestoreSnapshot: (snap: DocumentSnapshot) => void;
  onDiffSnapshot?: (snap: DocumentSnapshot) => void;
  onOpenBackup?: () => void;
}

export function LeftDrawer(props: LeftDrawerProps) {
  const { open, tab, onTabChange, onClose } = props;
  const [search, setSearch] = useState('');
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const filteredDocs = props.docs
    .filter((d) => d.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (a.metadata.starred !== b.metadata.starred) {
        return a.metadata.starred ? -1 : 1;
      }
      return b.metadata.updatedAt - a.metadata.updatedAt;
    });

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className="no-print lg:hidden fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]"
      />

      <aside
        aria-label="Documents and outline"
        className="no-print fixed lg:static inset-y-0 left-0 z-40 w-[280px] max-w-[88vw] bg-white dark:bg-[#161b24] border-r border-[#e2e5eb] dark:border-[#262d3b] flex flex-col shrink-0 shadow-xl lg:shadow-none transition-colors"
      >
        {/* Header + Tabs */}
        <div className="px-3 pt-2.5 pb-0 border-b border-[#e2e5eb] dark:border-[#262d3b] shrink-0">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[13.5px] font-semibold text-[#141821] dark:text-[#e8ecf4]">Workspace</h2>
            <button
              type="button"
              aria-label="Close workspace drawer"
              onClick={onClose}
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-0.5 text-[11.5px] font-medium">
            {(
              [
                { id: 'documents', label: 'Files' },
                { id: 'templates', label: 'Templates' },
                { id: 'outline', label: 'Outline' },
                { id: 'history', label: 'History' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative py-2 whitespace-nowrap transition-colors ${
                  tab === item.id
                    ? 'text-[#1d4ed8] dark:text-[#60a5fa]'
                    : 'text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
                }`}
              >
                {item.label}
                {tab === item.id && (
                  <span className="absolute bottom-0 left-1 right-1 h-[2px] bg-[#1d4ed8] dark:bg-[#60a5fa] rounded-t" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3">
          {tab === 'documents' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={props.onCreateBlank}
                  className="flex-1 h-8 px-2.5 rounded-md bg-[#1d4ed8] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#1e40af]"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  New blank
                </button>
                <button
                  type="button"
                  title="Import .docx, .html, .md, or .txt"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-2.5 rounded-md border border-[#e2e5eb] dark:border-[#262d3b] text-[12px] font-medium text-[#374151] dark:text-[#cbd5e1] inline-flex items-center gap-1 hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import
                </button>
                {props.onOpenBackup && (
                  <button
                    type="button"
                    title="Offline backup bundle (.folio.json)"
                    aria-label="Offline backup bundle"
                    onClick={props.onOpenBackup}
                    className="h-8 w-8 rounded-md border border-[#e2e5eb] dark:border-[#262d3b] text-[#374151] dark:text-[#cbd5e1] inline-flex items-center justify-center hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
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
                <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter documents"
                  className="w-full h-8 pl-8 pr-2.5 text-[12.5px] bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] rounded-md focus:outline-none focus:bg-white dark:focus:bg-[#161b24]"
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
                          ? 'bg-[#eff4ff] dark:bg-[#1e293b]'
                          : 'hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-[13px] font-medium truncate ${
                              isActive
                                ? 'text-[#1d4ed8] dark:text-[#60a5fa]'
                                : 'text-[#141821] dark:text-[#e8ecf4]'
                            }`}
                          >
                            {doc.title}
                          </div>
                          <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] tabular-nums mt-0.5">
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
                          className="p-1 text-[#94a3b8] hover:text-[#d97706]"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              doc.metadata.starred ? 'fill-[#f59e0b] text-[#d97706]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1.5 opacity-80 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            props.onDuplicateDoc(doc.id);
                          }}
                          className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4] inline-flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          Duplicate
                        </button>
                        {props.docs.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              props.onDeleteDoc(doc.id);
                            }}
                            className="text-[11px] text-[#dc2626] dark:text-[#f87171] hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {filteredDocs.length === 0 && (
                  <p className="text-[12.5px] text-[#5c6475] dark:text-[#94a3b8] py-6 text-center">
                    No matching documents.
                  </p>
                )}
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
                  className="w-full text-left p-3 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] hover:border-[#1d4ed8] dark:hover:border-[#60a5fa] hover:bg-[#eff4ff]/50 dark:hover:bg-[#1e293b]/70 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#141821] dark:text-[#e8ecf4]">{tpl.name}</span>
                    <span className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">{tpl.category}</span>
                  </div>
                  <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8] mt-1 leading-snug">{tpl.description}</p>
                </button>
              ))}
            </div>
          )}

          {tab === 'outline' && (
            <div>
              {props.headings.length === 0 ? (
                <div className="text-center py-8 px-2">
                  <ListTree className="w-6 h-6 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-[12.5px] text-[#5c6475] dark:text-[#94a3b8]">
                    Add Heading 1–4 blocks to build a navigable document outline.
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
                        className={`w-full text-left py-1.5 pr-2 rounded-md text-[12.5px] truncate transition-colors ${
                          isCurrent
                            ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] font-medium'
                            : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#eff4ff] dark:hover:bg-[#1f2633] hover:text-[#1d4ed8] dark:hover:text-[#60a5fa]'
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

          {tab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={snapshotLabel}
                  onChange={(e) => setSnapshotLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      props.onSaveSnapshot(snapshotLabel.trim() || 'Manual checkpoint');
                      setSnapshotLabel('');
                    }
                  }}
                  placeholder="Checkpoint label"
                  className="flex-1 min-w-0 h-8 px-2.5 text-[12px] bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] rounded-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    props.onSaveSnapshot(snapshotLabel.trim() || 'Manual checkpoint');
                    setSnapshotLabel('');
                  }}
                  className="h-8 px-2.5 rounded-md bg-[#141821] dark:bg-[#1d4ed8] text-white text-[12px] font-medium whitespace-nowrap"
                >
                  Save
                </button>
              </div>

              {props.snapshots.length === 0 ? (
                <div className="text-center py-8 px-2">
                  <History className="w-6 h-6 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-[12.5px] text-[#5c6475] dark:text-[#94a3b8]">
                    Save checkpoints to restore earlier versions anytime.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {props.snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-[#f8f9fb] dark:bg-[#0e1117]"
                    >
                      <div className="text-[12.5px] font-medium text-[#141821] dark:text-[#e8ecf4] truncate">
                        {snap.label}
                      </div>
                      <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] tabular-nums mt-0.5">
                        {formatDateTime(snap.createdAt)} · {snap.wordCount} words
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <button
                          type="button"
                          onClick={() => props.onRestoreSnapshot(snap)}
                          className="text-[11.5px] font-medium text-[#1d4ed8] dark:text-[#60a5fa] hover:underline inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore version
                        </button>
                        {props.onDiffSnapshot && (
                          <button
                            type="button"
                            onClick={() => props.onDiffSnapshot?.(snap)}
                            className="text-[11.5px] font-medium text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4] inline-flex items-center gap-1"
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
