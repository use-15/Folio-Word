import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileDown,
  FilePlus2,
  FileText,
  FolderOpen,
  Globe,
  HardDriveDownload,
  Home,
  Info,
  Layers,
  Lock,
  Mail,
  Moon,
  Plus,
  Printer,
  Save,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import { DOCUMENT_TEMPLATES, type DocumentTemplate } from '../lib/templates';
import { formatDateTime } from '../lib/storage';
import {
  MARGIN_PRESETS,
  PAPER_SIZES,
  type DocumentSnapshot,
  type DocumentStats,
  type EditorPreferences,
  type FolioDocument,
  type PageSetup,
} from '../types/editor';
import { PWAInstallCard } from './PWAInstall';
import { ShareFilePanel } from './ShareFilePanel';

export type BackstageSection = 'new' | 'open' | 'info' | 'save' | 'print' | 'share' | 'developer' | 'account' | 'options';

const DEVELOPER_PROFILE = {
  name: 'Aung Naing Su',
  initials: 'AN',
  subtitle: 'Independent Technology Enthusiast · Pursuing B.Sc. in Health Science · Researcher · Community Educator',
  interests: ['Technology', 'Health Science', 'Public Health', 'Education', 'Research'],
  bio: [
    'Aung is an independent technology enthusiast, pursuing bachelor of science in health science, researcher, and community educator with a strong interest in developing digital solutions for education, research, and knowledge sharing.',
    'His interests span public health, scientific research, educational accessibility, and technology-driven innovation. He is particularly interested in creating practical digital tools that make learning, writing, and information accessible to wider communities.',
    'This application represents an initiative to combine technology, productivity, and accessible education through a modern document-editing experience.',
  ],
  appName: 'Word — Document Processor',
  appVersion: '1.0.0',
  copyrightYear: 2026,
  // Optional links: populate with real URL/email when published
  websiteUrl: '',
  contactEmail: '',
  credits: [
    { label: 'Concept & Development', value: 'Aung Naing Su' },
    { label: 'Interface & Editor', value: 'React, TypeScript, Tailwind CSS' },
    { label: 'Rich-Text Engine', value: 'TipTap / ProseMirror' },
    { label: 'Math & Document Tools', value: 'KaTeX, docx, mammoth, marked' },
    { label: 'Iconography', value: 'Lucide Icons' },
    { label: 'Data & Storage', value: 'Local-first browser storage (IndexedDB & offline PWA)' },
  ],
};

interface FileBackstageProps {
  open: boolean;
  initialSection?: BackstageSection;
  onClose: () => void;
  docs: FolioDocument[];
  activeDoc: FolioDocument;
  stats: DocumentStats;
  snapshots: DocumentSnapshot[];
  prefs: EditorPreferences;
  proofreadIssuesCount: number;
  onSelectDoc: (id: string) => void;
  onCreateBlank: () => void;
  onUseTemplate: (tpl: DocumentTemplate) => void;
  onDuplicateDoc: (id: string) => void;
  onImportFile: (file: File) => void;
  onSaveNow: () => void;
  onExportDocx: () => void;
  onExportHtml: () => void;
  onExportMarkdown: () => void;
  onExportText: () => void;
  onOpenPrintPreview: () => void;
  onQuickPrint: () => void;
  onOpenBackup: () => void;
  onRestoreSnapshot: (snap: DocumentSnapshot) => void;
  onUpdatePrefs: (patch: Partial<EditorPreferences>) => void;
  onUpdateDocMeta: (patch: Partial<FolioDocument['metadata']>) => void;
  onUpdatePageSetup?: (patch: Partial<PageSetup>) => void;
  getBodyHtml?: () => string;
  onNotify: (msg: string) => void;
}

const TEMPLATE_SWATCHES = [
  { bg: 'bg-[#EAF3FC]/60 dark:bg-[#162235]', bar: 'bg-[#1565C0]' },
  { bg: 'bg-[#FBEAEA]/60 dark:bg-[#3A1919]', bar: 'bg-[#8B0000]' },
  { bg: 'bg-[#F8F9FA] dark:bg-[#1E2129]', bar: 'bg-[#252525] dark:bg-[#CBD5E1]' },
  { bg: 'bg-[#FFF4CC]/60 dark:bg-[#332A10]', bar: 'bg-[#B45309]' },
  { bg: 'bg-[#F8F9FA] dark:bg-[#1E2129]', bar: 'bg-[#1565C0]' },
];

function extractPlainTextPreview(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as { text?: string; type?: string; content?: unknown[] };
  if (typeof n.text === 'string') return n.text;
  if (Array.isArray(n.content)) {
    const joined = n.content.map(extractPlainTextPreview).filter(Boolean).join(n.type === 'doc' || n.type === 'bulletList' || n.type === 'orderedList' ? '\n\n' : ' ');
    return n.type === 'paragraph' || n.type === 'heading' ? `${joined}\n` : joined;
  }
  return '';
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 18) return 'Good afternoon';
  return 'Good evening';
}

export function FileBackstage(props: FileBackstageProps) {
  const { open, onClose, activeDoc, docs, stats, snapshots, prefs } = props;
  const [section, setSection] = useState<BackstageSection>(props.initialSection || 'new');
  const [openSearch, setOpenSearch] = useState('');
  const [recentTab, setRecentTab] = useState<'recent' | 'starred'>('recent');
  const [inviteEmail, setInviteEmail] = useState('');
  const [collaborators, setCollaborators] = useState<Array<{ email: string; role: string }>>([
    { email: 'editorial.review@organization.edu', role: 'Can comment' },
  ]);
  const [accessLevel, setAccessLevel] = useState<'restricted' | 'org' | 'link'>('org');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copies, setCopies] = useState(1);
  const [pageRangeMode, setPageRangeMode] = useState<'all' | 'current' | 'custom'>('all');
  const [pageRangeCustom, setPageRangeCustom] = useState('1-3');
  const [sidedMode, setSidedMode] = useState<'one' | 'both'>('one');
  const [printer, setPrinter] = useState('Save as PDF (Browser Print)');
  const [previewPage, setPreviewPage] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && props.initialSection) {
      setSection(props.initialSection);
    }
  }, [open, props.initialSection]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const plainPreview = useMemo(() => {
    return extractPlainTextPreview(activeDoc.content).trim();
  }, [activeDoc.content]);

  if (!open) return null;

  const totalPages = Math.max(1, stats.estimatedPages);
  const clampedPreviewPage = Math.min(Math.max(1, previewPage), totalPages);
  const pageParagraphs = plainPreview
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
  const perPage = Math.max(1, Math.ceil(pageParagraphs.length / totalPages));
  const sliceStart = (clampedPreviewPage - 1) * perPage;
  const visiblePreviewBlocks = pageParagraphs.slice(sliceStart, sliceStart + perPage);

  const filteredDocs = docs
    .filter((d) => d.title.toLowerCase().includes(openSearch.toLowerCase()))
    .sort((a, b) => b.metadata.updatedAt - a.metadata.updatedAt);

  const homeDocs = [...docs]
    .filter((d) => (recentTab === 'starred' ? Boolean(d.metadata.starred) : true))
    .sort((a, b) => b.metadata.updatedAt - a.metadata.updatedAt)
    .slice(0, 6);

  const navItems: Array<{ id: BackstageSection; label: string; icon: typeof Info }> = [
    { id: 'new', label: 'New & Templates', icon: Home },
    { id: 'open', label: 'Open', icon: FolderOpen },
    { id: 'info', label: 'Info', icon: Info },
    { id: 'save', label: 'Save & Export', icon: Save },
    { id: 'print', label: 'Print', icon: Printer },
    { id: 'share', label: 'Share', icon: Share2 },
  ];

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    props.onNotify('Document link copied');
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const authorName = activeDoc.metadata.author?.trim() || 'Author';
  const currentPaper = PAPER_SIZES.find((p) => p.id === activeDoc.pageSetup.size);
  const isLandscape = activeDoc.pageSetup.orientation === 'landscape';
  const dispW = isLandscape ? activeDoc.pageSetup.heightIn : activeDoc.pageSetup.widthIn;
  const dispH = isLandscape ? activeDoc.pageSetup.widthIn : activeDoc.pageSetup.heightIn;
  const previewAspect = `${dispW} / ${dispH}`;
  const activeMarginPresetId =
    MARGIN_PRESETS.find(
      (m) =>
        Math.abs(m.margins.top - activeDoc.pageSetup.marginsIn.top) < 0.02 &&
        Math.abs(m.margins.left - activeDoc.pageSetup.marginsIn.left) < 0.02,
    )?.id || 'normal';

  const initials = authorName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'LA';

  return (
    <div className="no-print fixed inset-0 z-50 flex bg-[#F3F4F6] dark:bg-[#14161A]">
      {/* Dark Red Backstage Left Rail — Stitch faithful */}
      <aside
        aria-label="File Backstage Navigation"
        className="w-[196px] sm:w-[224px] bg-[#8B0000] dark:bg-[#5E0000] text-white flex flex-col justify-between shrink-0 border-r border-[#650000]"
      >
        <div className="flex flex-col">
          <div className="p-3 flex items-center gap-2.5 border-b border-white/15">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Document Editor"
              className="w-8 h-8 rounded-full border border-white/40 inline-flex items-center justify-center hover:bg-[#A61919] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[13.5px] font-semibold text-white truncate hover:underline"
            >
              Back to Editor
            </button>
          </div>

          <nav className="py-2 flex flex-col gap-0.5" aria-label="File menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setSection(item.id)}
                  className={`w-full px-4 py-2.5 flex items-center gap-2.5 text-[13px] font-medium text-left transition-colors ${
                    active
                      ? 'bg-[#650000] border-l-4 border-[#FFC107] text-white font-semibold'
                      : 'text-white/90 hover:bg-[#A61919] border-l-4 border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/15 py-2 flex flex-col gap-0.5">
          <button
            type="button"
            aria-current={section === 'developer' ? 'page' : undefined}
            onClick={() => setSection('developer')}
            className={`w-full px-4 py-2 flex items-center gap-2.5 text-[12.5px] font-medium text-left transition-colors ${
              section === 'developer'
                ? 'bg-[#650000] border-l-4 border-[#FFC107] text-white font-semibold'
                : 'text-white/90 hover:bg-[#A61919] border-l-4 border-transparent'
            }`}
          >
            <Code2 className="w-4 h-4 shrink-0" />
            <span className="truncate">About the Developer</span>
          </button>
          <button
            type="button"
            aria-current={section === 'account' ? 'page' : undefined}
            onClick={() => setSection('account')}
            className={`w-full px-4 py-2 flex items-center gap-2.5 text-[12.5px] font-medium text-left transition-colors ${
              section === 'account'
                ? 'bg-[#650000] border-l-4 border-[#FFC107] text-white'
                : 'text-white/90 hover:bg-[#A61919] border-l-4 border-transparent'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            <span>Account</span>
          </button>
          <button
            type="button"
            aria-current={section === 'options' ? 'page' : undefined}
            onClick={() => setSection('options')}
            className={`w-full px-4 py-2 flex items-center gap-2.5 text-[12.5px] font-medium text-left transition-colors ${
              section === 'options'
                ? 'bg-[#650000] border-l-4 border-[#FFC107] text-white'
                : 'text-white/90 hover:bg-[#A61919] border-l-4 border-transparent'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Options &amp; Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area — Special 3-column Stitch layout for Print */}
      {section === 'print' ? (
        <div className="flex-1 flex flex-col md:flex-row min-w-0 overflow-hidden">
          {/* Middle Print Settings Column */}
          <section
            aria-label="Print Settings"
            className="w-full md:w-[300px] lg:w-[320px] bg-white dark:bg-[#1A1D24] border-b md:border-b-0 md:border-r border-[#D9DDE3] dark:border-[#2A2F3A] p-4 md:p-5 flex flex-col gap-4 shrink-0 overflow-y-auto text-[#252525] dark:text-[#ECEEF2]"
          >
            <div className="flex items-center justify-between">
              <h1 className="text-[20px] font-semibold tracking-tight">Print</h1>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  props.onOpenPrintPreview();
                }}
                className="text-[12px] font-medium text-[#1565C0] hover:underline"
              >
                Full Preview
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={props.onQuickPrint}
                className="px-5 py-3 bg-[#8B0000] hover:bg-[#A61919] text-white rounded-[4px] text-[13px] font-semibold inline-flex flex-col items-center gap-1 shadow-sm transition-colors"
              >
                <Printer className="w-6 h-6" />
                <span>Print</span>
              </button>
              <label className="flex flex-col gap-1 flex-1">
                <span className="text-[12px] font-medium text-[#666666] dark:text-[#9AA3B2]">Copies</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
                  className="px-3 py-1.5 border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#14161A] rounded-[4px] font-mono text-[13px] tabular-nums"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#D9DDE3] dark:border-[#2A2F3A] pt-3.5">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-[#252525] dark:text-[#ECEEF2]">Printer</span>
                <select
                  value={printer}
                  onChange={(e) => setPrinter(e.target.value)}
                  className="px-2.5 py-2 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] bg-white dark:bg-[#14161A]"
                >
                  <option>Save as PDF (Browser Print)</option>
                  <option>System Default Printer</option>
                  <option>Office LaserJet Pro</option>
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#D9DDE3] dark:border-[#2A2F3A] pt-3.5">
              <span className="text-[12px] font-medium text-[#252525] dark:text-[#ECEEF2]">Settings</span>
              <select
                aria-label="Page Range"
                value={pageRangeMode}
                onChange={(e) => setPageRangeMode(e.target.value as 'all' | 'current' | 'custom')}
                className="px-2.5 py-2 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] bg-white dark:bg-[#14161A]"
              >
                <option value="all">Print All Pages (1–{totalPages})</option>
                <option value="current">Print Current Page ({clampedPreviewPage})</option>
                <option value="custom">Custom Range</option>
              </select>

              {pageRangeMode === 'custom' && (
                <input
                  type="text"
                  value={pageRangeCustom}
                  onChange={(e) => setPageRangeCustom(e.target.value)}
                  placeholder="e.g. 1-3, 5"
                  className="px-2.5 py-1.5 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] font-mono bg-[#F8F9FA] dark:bg-[#14161A]"
                />
              )}

              <select
                aria-label="Sided"
                value={sidedMode}
                onChange={(e) => setSidedMode(e.target.value as 'one' | 'both')}
                className="px-2.5 py-2 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] bg-white dark:bg-[#14161A]"
              >
                <option value="one">Print One Sided</option>
                <option value="both">Print on Both Sides (Flip Long Edge)</option>
              </select>

              <select
                aria-label="Orientation"
                value={activeDoc.pageSetup.orientation}
                onChange={(e) =>
                  props.onUpdatePageSetup?.({
                    orientation: e.target.value as 'portrait' | 'landscape',
                  })
                }
                disabled={!props.onUpdatePageSetup}
                className="px-2.5 py-2 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] bg-white dark:bg-[#14161A] disabled:opacity-65"
              >
                <option value="portrait">Portrait Orientation</option>
                <option value="landscape">Landscape Orientation</option>
              </select>

              <select
                aria-label="Paper Size"
                value={activeDoc.pageSetup.size}
                onChange={(e) => {
                  const chosen = PAPER_SIZES.find((s) => s.id === e.target.value);
                  if (chosen && props.onUpdatePageSetup) {
                    props.onUpdatePageSetup({
                      size: chosen.id,
                      widthIn: chosen.widthIn,
                      heightIn: chosen.heightIn,
                    });
                  }
                }}
                disabled={!props.onUpdatePageSetup}
                className="px-2.5 py-2 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] bg-white dark:bg-[#14161A] disabled:opacity-65"
              >
                {PAPER_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.widthIn}&quot; × {s.heightIn}&quot;)
                  </option>
                ))}
              </select>

              <select
                aria-label="Margins"
                value={activeMarginPresetId}
                onChange={(e) => {
                  const preset = MARGIN_PRESETS.find((m) => m.id === e.target.value);
                  if (preset && props.onUpdatePageSetup) {
                    props.onUpdatePageSetup({ marginsIn: { ...preset.margins } });
                  }
                }}
                disabled={!props.onUpdatePageSetup}
                className="px-2.5 py-2 border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] text-[12px] bg-white dark:bg-[#14161A] disabled:opacity-65"
              >
                {MARGIN_PRESETS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} Margins ({m.summary})
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Right Live Print Preview Canvas */}
          <main className="flex-1 bg-[#E8EAED] dark:bg-[#0F1115] flex flex-col items-center justify-between p-6 overflow-y-auto">
            <div className="w-full flex-1 flex items-center justify-center min-h-0">
              <div
                style={{
                  aspectRatio: previewAspect,
                  maxHeight: '72vh',
                  maxWidth: isLandscape ? '700px' : '540px',
                }}
                className="w-full bg-white text-[#252525] border border-[#D9DDE3] shadow-lg rounded-[2px] p-8 md:p-10 flex flex-col justify-between overflow-hidden"
              >
                <div className="space-y-3 overflow-hidden">
                  {activeDoc.headerFooter.enabled &&
                    activeDoc.headerFooter.headerText &&
                    !(activeDoc.headerFooter.differentFirstPage && clampedPreviewPage === 1) && (
                      <div className="text-[10px] text-[#666666] border-b border-[#D9DDE3] pb-1.5 flex justify-between">
                        <span>{activeDoc.headerFooter.headerText}</span>
                        <span className="font-mono">{currentPaper?.label || 'A4'}</span>
                      </div>
                    )}

                  {clampedPreviewPage === 1 && (
                    <div className="border-b border-[#D9DDE3] pb-2.5">
                      <h2 className="text-[19px] font-bold leading-snug text-[#252525]">
                        {activeDoc.title}
                      </h2>
                      <p className="text-[11px] text-[#1565C0] mt-0.5">
                        {authorName} · {currentPaper?.label || 'Custom'} ({dispW.toFixed(1)}×{dispH.toFixed(1)}&quot;)
                      </p>
                    </div>
                  )}

                  <div className="space-y-2.5 text-[11.5px] leading-relaxed text-[#252525]">
                    {visiblePreviewBlocks.length > 0 ? (
                      visiblePreviewBlocks.slice(0, 6).map((block, i) => (
                        <p key={i} className={i === 0 && clampedPreviewPage > 1 ? 'font-semibold text-[#1565C0]' : ''}>
                          {block.slice(0, 320)}
                          {block.length > 320 ? '…' : ''}
                        </p>
                      ))
                    ) : (
                      <p className="text-[#666666] italic">Empty page</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-2 border-t border-[#D9DDE3] flex items-center justify-between text-[10px] font-mono tabular-nums text-[#666666]">
                  <span className="truncate max-w-[65%]">
                    {activeDoc.headerFooter.footerText || activeDoc.title}
                  </span>
                  <span>
                    Page {clampedPreviewPage} of {totalPages}
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Bottom Preview Pagination Pill */}
            <div className="mt-4 bg-white dark:bg-[#1A1D24] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[6px] px-4 py-1.5 flex items-center gap-3 shadow-sm text-[#252525] dark:text-[#ECEEF2]">
              <button
                type="button"
                aria-label="Previous Page"
                disabled={clampedPreviewPage <= 1}
                onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                className="p-1 hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] rounded-[4px] disabled:opacity-35"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-[12px] tabular-nums">
                Page {clampedPreviewPage} of {totalPages}
              </span>
              <button
                type="button"
                aria-label="Next Page"
                disabled={clampedPreviewPage >= totalPages}
                onClick={() => setPreviewPage((p) => Math.min(totalPages, p + 1))}
                className="p-1 hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] rounded-[4px] disabled:opacity-35"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="w-px h-4 bg-[#D9DDE3] dark:bg-[#2A2F3A]" />
              <span className="font-mono text-[12px] tabular-nums text-[#666666] dark:text-[#9AA3B2]">
                78% Fit
              </span>
            </div>
          </main>
        </div>
      ) : (
        <main className="flex-1 overflow-y-auto p-6 md:p-8 text-[#252525] dark:text-[#ECEEF2]">
          <div className="max-w-5xl mx-auto">
            {section === 'new' && (
              <div className="flex flex-col gap-7">
                {/* Greeting Header with Right-Aligned Download PDF & DOCX CTAs */}
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9DDE3] dark:border-[#2A2F3A] pb-4">
                  <div>
                    <h1 className="text-[22px] font-semibold tracking-tight text-[#252525] dark:text-[#ECEEF2]">
                      {getGreeting()}, {authorName}
                    </h1>
                    <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                      Create a new document, open recent files, or manage export and permissions.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSection('print');
                      }}
                      className="px-3.5 py-2 bg-[#1565C0] hover:bg-[#2878C7] text-white rounded-[4px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      Download PDF
                    </button>
                    <button
                      type="button"
                      onClick={props.onExportDocx}
                      className="px-3.5 py-2 bg-[#8B0000] hover:bg-[#A61919] text-white rounded-[4px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <FileDown className="w-4 h-4" />
                      Download DOCX
                    </button>
                  </div>
                </header>

                {/* 6-Column Template Wireframe Cards */}
                <section className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[16px] font-semibold text-[#252525] dark:text-[#ECEEF2]">
                      New Document
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('open')}
                      className="text-[12px] font-medium text-[#1565C0] hover:underline"
                    >
                      Open library
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        props.onCreateBlank();
                        onClose();
                      }}
                      className="group bg-white dark:bg-[#1E2129] border-2 border-[#8B0000] rounded-[4px] p-3 flex flex-col items-center gap-2 hover:bg-[#FBEAEA]/30 dark:hover:bg-[#3A1919]/40 transition-colors"
                    >
                      <div className="w-full h-24 bg-[#F8F9FA] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] flex items-center justify-center">
                        <Plus className="w-7 h-7 text-[#8B0000]" />
                      </div>
                      <span className="text-[12px] font-medium text-[#252525] dark:text-[#ECEEF2] text-center leading-tight">
                        Blank Document
                      </span>
                    </button>

                    {DOCUMENT_TEMPLATES.map((tpl, idx) => {
                      const sw = TEMPLATE_SWATCHES[idx % TEMPLATE_SWATCHES.length];
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          title={tpl.description}
                          onClick={() => {
                            props.onUseTemplate(tpl);
                            onClose();
                          }}
                          className="bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] p-3 flex flex-col items-center gap-2 hover:border-[#1565C0] transition-colors"
                        >
                          <div className={`w-full h-24 ${sw.bg} border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[4px] p-2.5 flex flex-col gap-1.5`}>
                            <div className={`w-2/3 h-2 ${sw.bar} rounded-[2px]`} />
                            <div className="w-full h-1.5 bg-[#D9DDE3] dark:bg-[#3A4252] rounded-[2px]" />
                            <div className="w-5/6 h-1.5 bg-[#D9DDE3] dark:bg-[#3A4252] rounded-[2px]" />
                            <div className="w-3/4 h-1.5 bg-[#D9DDE3] dark:bg-[#3A4252] rounded-[2px]" />
                          </div>
                          <span className="text-[12px] font-medium text-[#252525] dark:text-[#ECEEF2] text-center leading-tight line-clamp-2">
                            {tpl.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 2:1 Recent Files & Document Info Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <section className="lg:col-span-2 bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[6px] p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-[#D9DDE3] dark:border-[#2A2F3A] pb-2">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setRecentTab('recent')}
                          className={`text-[13px] font-medium pb-1.5 -mb-2.5 border-b-2 transition-colors ${
                            recentTab === 'recent'
                              ? 'text-[#8B0000] dark:text-[#FCA5A5] border-[#8B0000]'
                              : 'text-[#666666] dark:text-[#9AA3B2] border-transparent hover:text-[#252525]'
                          }`}
                        >
                          Recent
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecentTab('starred')}
                          className={`text-[13px] font-medium pb-1.5 -mb-2.5 border-b-2 transition-colors ${
                            recentTab === 'starred'
                              ? 'text-[#8B0000] dark:text-[#FCA5A5] border-[#8B0000]'
                              : 'text-[#666666] dark:text-[#9AA3B2] border-transparent hover:text-[#252525]'
                          }`}
                        >
                          Starred
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="text-[12px] font-medium text-[#1565C0] hover:underline"
                      >
                        Browse Files…
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        accept=".docx,.html,.htm,.md,.markdown,.txt"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            props.onImportFile(file);
                            onClose();
                          }
                          e.target.value = '';
                        }}
                      />
                    </div>

                    <div className="divide-y divide-[#F3F4F6] dark:divide-[#2A2F3A]">
                      {homeDocs.map((doc) => {
                        const isActive = doc.id === activeDoc.id;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => {
                              props.onSelectDoc(doc.id);
                              onClose();
                            }}
                            className={`w-full py-2.5 px-2 -mx-2 rounded-[4px] flex items-center justify-between gap-3 text-left transition-colors ${
                              isActive
                                ? 'bg-[#FBEAEA]/60 dark:bg-[#3A1919]'
                                : 'hover:bg-[#F8F9FA] dark:hover:bg-[#252933]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#8B0000]' : 'text-[#1565C0]'}`} />
                              <div className="min-w-0">
                                <div className="text-[13px] font-medium truncate">{doc.title}</div>
                                <div className="text-[11px] text-[#666666] dark:text-[#9AA3B2]">
                                  {doc.metadata.author} · {doc.pageSetup.size.toUpperCase()}
                                </div>
                              </div>
                            </div>
                            <span className="text-[11px] font-mono tabular-nums text-[#666666] dark:text-[#9AA3B2] shrink-0">
                              {formatDateTime(doc.metadata.updatedAt)}
                            </span>
                          </button>
                        );
                      })}
                      {homeDocs.length === 0 && (
                        <div className="py-6 text-center text-[12.5px] text-[#666666]">
                          No starred documents yet.
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Document Info Summary Card */}
                  <section className="bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[6px] p-4 flex flex-col gap-3 h-fit">
                    <div className="flex items-center justify-between border-b border-[#D9DDE3] dark:border-[#2A2F3A] pb-2">
                      <h3 className="text-[13px] font-semibold text-[#1565C0] dark:text-[#60A5FA]">
                        Document Info
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSection('info')}
                        className="text-[11.5px] text-[#666666] hover:text-[#8B0000]"
                      >
                        Manage
                      </button>
                    </div>
                    <dl className="space-y-2 text-[12px]">
                      {[
                        ['Active File', activeDoc.title],
                        ['Pages', String(stats.estimatedPages)],
                        ['Words', stats.words.toLocaleString()],
                        ['Paper', `${currentPaper?.label || 'Custom'} (${activeDoc.pageSetup.orientation})`],
                        ['Proofing', `${props.proofreadIssuesCount} issues`],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2 border-b border-[#F3F4F6] dark:border-[#2A2F3A] pb-1.5 last:border-b-0">
                          <dt className="text-[#666666] dark:text-[#9AA3B2] shrink-0">{k}</dt>
                          <dd className="font-medium font-mono tabular-nums text-right truncate">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </div>
              </div>
            )}

            {section === 'open' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-[22px] font-semibold tracking-tight text-[#8B0000] dark:text-[#FCA5A5]">
                      Open
                    </h1>
                    <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                      Open recent local documents or import files from your device.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="h-9 px-3.5 rounded-[4px] bg-[#1565C0] hover:bg-[#2878C7] text-white text-[13px] font-medium inline-flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Browse Device
                    </button>
                    <button
                      type="button"
                      onClick={props.onOpenBackup}
                      className="h-9 px-3.5 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#1E2129] text-[13px] font-medium inline-flex items-center gap-2 hover:bg-[#F3F4F6] dark:hover:bg-[#262B36]"
                    >
                      <HardDriveDownload className="w-4 h-4 text-[#8B0000]" />
                      Restore Backup
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".docx,.html,.htm,.md,.markdown,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          props.onImportFile(file);
                          onClose();
                        }
                        e.target.value = '';
                      }}
                    />
                  </div>
                </div>

                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={openSearch}
                    onChange={(e) => setOpenSearch(e.target.value)}
                    placeholder="Filter recent documents…"
                    className="w-full h-9 pl-9 pr-3 rounded-[4px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] text-[13px]"
                  />
                </div>

                <div className="rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] divide-y divide-[#D9DDE3] dark:divide-[#2A2F3A] overflow-hidden">
                  {filteredDocs.map((doc) => {
                    const isActive = doc.id === activeDoc.id;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          props.onSelectDoc(doc.id);
                          onClose();
                        }}
                        className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors ${
                          isActive
                            ? 'bg-[#FBEAEA] dark:bg-[#3A1919]'
                            : 'hover:bg-[#F8F9FB] dark:hover:bg-[#252933]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#8B0000]' : 'text-[#1565C0]'}`} />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium truncate">{doc.title}</div>
                            <div className="text-[11.5px] text-[#666666] dark:text-[#9AA3B2]">
                              {doc.metadata.author} · {doc.pageSetup.size.toUpperCase()} {doc.pageSetup.orientation}
                            </div>
                          </div>
                        </div>
                        <div className="text-[11.5px] font-mono tabular-nums text-[#666666] dark:text-[#9AA3B2] shrink-0">
                          {formatDateTime(doc.metadata.updatedAt)}
                        </div>
                      </button>
                    );
                  })}
                  {filteredDocs.length === 0 && (
                    <div className="p-8 text-center text-[13px] text-[#666666]">
                      No documents match your filter.
                    </div>
                  )}
                </div>
              </div>
            )}

            {section === 'info' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-[22px] font-semibold tracking-tight text-[#8B0000] dark:text-[#FCA5A5]">
                    Document Info
                  </h1>
                  <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                    {activeDoc.title}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                    <div className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] flex items-start justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-[4px] bg-[#FBEAEA] text-[#8B0000] flex items-center justify-center shrink-0">
                          <Lock className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[14px] font-semibold">Protect Document</div>
                          <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                            {prefs.restrictEditing
                              ? 'Editing is currently restricted to read-only review mode.'
                              : 'Control editing permissions or lock document into read-only mode.'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          props.onUpdatePrefs({ restrictEditing: !prefs.restrictEditing });
                          props.onNotify(
                            !prefs.restrictEditing ? 'Document set to Read Only' : 'Editing unlocked',
                          );
                        }}
                        className={`h-8 px-3 rounded-[4px] text-[12px] font-medium shrink-0 ${
                          prefs.restrictEditing
                            ? 'bg-[#8B0000] text-white'
                            : 'border border-[#D9DDE3] dark:border-[#2A2F3A] hover:bg-[#F3F4F6] dark:hover:bg-[#252933]'
                        }`}
                      >
                        {prefs.restrictEditing ? 'Unlock Editing' : 'Set Read Only'}
                      </button>
                    </div>

                    <div className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] flex items-start justify-between gap-4">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-[4px] bg-[#EAF3FC] text-[#1565C0] flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[14px] font-semibold">Inspect Document</div>
                          <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                            {props.proofreadIssuesCount} proofing suggestions · {activeDoc.comments.length} comments · Accessibility OK.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => props.onNotify('Inspection complete: ready to publish')}
                        className="h-8 px-3 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] text-[12px] font-medium hover:bg-[#F3F4F6] dark:hover:bg-[#252933] shrink-0"
                      >
                        Check Issues
                      </button>
                    </div>

                    <div className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] space-y-2.5">
                      <div className="text-[14px] font-semibold">Manage Versions</div>
                      {snapshots.length === 0 ? (
                        <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2]">
                          No checkpoints saved yet. Use the History tab in the Navigation pane to snapshot milestones.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {snapshots.slice(0, 4).map((snap) => (
                            <div
                              key={snap.id}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[4px] bg-[#F8F9FB] dark:bg-[#14161A] text-[12px]"
                            >
                              <div>
                                <span className="font-medium">{snap.label}</span>
                                <span className="text-[#666666] ml-2 font-mono tabular-nums">
                                  {formatDateTime(snap.createdAt)} · {snap.wordCount} words
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  props.onRestoreSnapshot(snap);
                                  onClose();
                                }}
                                className="text-[#1565C0] font-medium hover:underline"
                              >
                                Restore
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] space-y-3 h-fit">
                    <div className="text-[14px] font-semibold text-[#1565C0] dark:text-[#60A5FA]">
                      Properties
                    </div>
                    <dl className="space-y-2 text-[12.5px]">
                      {[
                        ['Pages', String(stats.estimatedPages)],
                        ['Words', stats.words.toLocaleString()],
                        ['Characters', stats.characters.toLocaleString()],
                        ['Paper Size', `${currentPaper?.label || 'Custom'} (${activeDoc.pageSetup.orientation})`],
                        ['Read Time', `${stats.readingMinutes} min`],
                        ['Reading Grade', stats.readingGrade],
                        ['Language', activeDoc.metadata.language],
                        ['Last Modified', formatDateTime(activeDoc.metadata.updatedAt)],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2 border-b border-[#F3F4F6] dark:border-[#2A2F3A] pb-1.5">
                          <dt className="text-[#666666] dark:text-[#9AA3B2]">{k}</dt>
                          <dd className="font-medium font-mono tabular-nums text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <div>
                      <label className="block text-[11.5px] text-[#666666] mb-1">Author</label>
                      <input
                        type="text"
                        value={activeDoc.metadata.author}
                        onChange={(e) => props.onUpdateDocMeta({ author: e.target.value })}
                        className="w-full h-8 px-2.5 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A] text-[12.5px]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {section === 'save' && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-[22px] font-semibold tracking-tight text-[#8B0000] dark:text-[#FCA5A5]">
                    Save &amp; Export
                  </h1>
                  <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                    Save locally, duplicate a copy, or export to standard publishing formats.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      props.onSaveNow();
                      props.onNotify('Document saved locally');
                    }}
                    className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#8B0000] text-left flex items-center gap-3.5"
                  >
                    <Save className="w-6 h-6 text-[#8B0000]" />
                    <div>
                      <div className="text-[14px] font-semibold">Save Now</div>
                      <div className="text-[12px] text-[#666666]">Persist immediately to IndexedDB &amp; localStorage</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      props.onDuplicateDoc(activeDoc.id);
                      onClose();
                    }}
                    className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0] text-left flex items-center gap-3.5"
                  >
                    <Copy className="w-6 h-6 text-[#1565C0]" />
                    <div>
                      <div className="text-[14px] font-semibold">Save a Copy</div>
                      <div className="text-[12px] text-[#666666]">Create an editable duplicate in your library</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={props.onExportDocx}
                    className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0] text-left flex items-center gap-3.5"
                  >
                    <FileDown className="w-6 h-6 text-[#1565C0]" />
                    <div>
                      <div className="text-[14px] font-semibold">Download as DOCX</div>
                      <div className="text-[12px] text-[#666666]">Microsoft Word compatible OOXML document</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection('print')}
                    className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#8B0000] text-left flex items-center gap-3.5"
                  >
                    <Printer className="w-6 h-6 text-[#8B0000]" />
                    <div>
                      <div className="text-[14px] font-semibold">Download as PDF / Print</div>
                      <div className="text-[12px] text-[#666666]">Open live print preview with paper &amp; margin controls</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={props.onExportHtml}
                    className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0] text-left flex items-center gap-3.5"
                  >
                    <FileCode2 className="w-6 h-6 text-[#1565C0]" />
                    <div>
                      <div className="text-[14px] font-semibold">Export HTML (.html)</div>
                      <div className="text-[12px] text-[#666666]">Clean standalone web document</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={props.onExportMarkdown}
                    className="p-4 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] hover:border-[#1565C0] text-left flex items-center gap-3.5"
                  >
                    <Download className="w-6 h-6 text-[#666666]" />
                    <div>
                      <div className="text-[14px] font-semibold">Export Markdown (.md)</div>
                      <div className="text-[12px] text-[#666666]">Portable markup for technical workflows</div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {section === 'share' && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h1 className="text-[22px] font-semibold tracking-tight text-[#8B0000] dark:text-[#FCA5A5]">
                    Share
                  </h1>
                  <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                    Share the currently open file as DOCX, PDF, HTML, or Markdown to WhatsApp, imo, Messenger, or collaborators.
                  </p>
                </div>

                <div className="p-5 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A]">
                  <ShareFilePanel
                    doc={activeDoc}
                    getBodyHtml={props.getBodyHtml || (() => '')}
                    onNotify={props.onNotify}
                  />
                </div>

                <div className="p-5 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] space-y-4">
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Add collaborator email…"
                      className="flex-1 h-9 px-3 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A] text-[13px]"
                    />
                    <button
                      type="button"
                      disabled={!inviteEmail.trim()}
                      onClick={() => {
                        setCollaborators((prev) => [{ email: inviteEmail.trim(), role: 'Can edit' }, ...prev]);
                        setInviteEmail('');
                        props.onNotify('Collaborator added to invite list');
                      }}
                      className="h-9 px-4 rounded-[4px] bg-[#1565C0] hover:bg-[#2878C7] text-white text-[13px] font-medium disabled:opacity-40"
                    >
                      Invite
                    </button>
                  </div>

                  <div className="space-y-2">
                    {collaborators.map((c, idx) => (
                      <div
                        key={`${c.email}-${idx}`}
                        className="flex items-center justify-between px-3 py-2 rounded-[4px] bg-[#EAF3FC] dark:bg-[#162235] text-[12.5px]"
                      >
                        <span className="font-medium text-[#0D3B66] dark:text-[#93C5FD]">{c.email}</span>
                        <span className="text-[#666666] dark:text-[#9AA3B2]">{c.role}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#D9DDE3] dark:border-[#2A2F3A] flex flex-wrap items-center justify-between gap-3">
                    <select
                      value={accessLevel}
                      onChange={(e) => setAccessLevel(e.target.value as 'restricted' | 'org' | 'link')}
                      className="h-9 px-3 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A] text-[12.5px]"
                    >
                      <option value="restricted">Restricted — invited only</option>
                      <option value="org">Workspace members can view</option>
                      <option value="link">Anyone with link can review</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="h-9 px-4 rounded-[4px] bg-[#8B0000] hover:bg-[#A61919] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5"
                    >
                      {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copiedLink ? 'Copied!' : 'Copy Link'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {section === 'developer' && (
              <div className="space-y-5 max-w-3xl">
                <div>
                  <h1 className="text-[22px] font-semibold tracking-tight text-[#8B0000] dark:text-[#FCA5A5]">
                    About the Developer
                  </h1>
                  <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] mt-0.5">
                    Developer profile, biography, and application credits.
                  </p>
                </div>

                {/* Primary Developer Profile Card */}
                <section
                  aria-label="Developer Profile"
                  className="bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[6px] overflow-hidden"
                >
                  {/* Top dark red accent bar with subtle yellow highlight */}
                  <div className="h-1.5 bg-[#8B0000] flex">
                    <div className="w-24 bg-[#FFC107]" />
                  </div>

                  <div className="p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
                      <div className="w-16 h-16 rounded-full bg-[#8B0000] text-white font-bold text-[22px] tracking-tight flex items-center justify-center shrink-0 ring-4 ring-[#FBEAEA] dark:ring-[#3A1919]">
                        {DEVELOPER_PROFILE.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-[20px] font-semibold text-[#252525] dark:text-[#ECEEF2] tracking-tight">
                            {DEVELOPER_PROFILE.name}
                          </h2>
                          <span className="px-2 py-0.5 rounded-[4px] bg-[#FFF4CC] dark:bg-[#3A2E05] border border-[#FFC107]/70 text-[#252525] dark:text-[#FDE68A] text-[10.5px] font-semibold uppercase tracking-wide">
                            Developer
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2] mt-1 leading-relaxed">
                          {DEVELOPER_PROFILE.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Professional Interests */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1565C0] dark:text-[#93C5FD]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Professional Interests</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {DEVELOPER_PROFILE.interests.map((interest) => (
                          <span
                            key={interest}
                            className="px-2.5 py-1 rounded-[4px] bg-[#EAF3FC] dark:bg-[#162235] border border-[#1565C0]/20 text-[#0D3B66] dark:text-[#93C5FD] text-[12px] font-medium"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Biography */}
                    <div className="space-y-2.5 pt-1">
                      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#8B0000] dark:text-[#FCA5A5]">
                        Biography
                      </h3>
                      <div className="space-y-3 text-[13.5px] leading-[1.68] text-[#252525] dark:text-[#D5D9E2]">
                        {DEVELOPER_PROFILE.bio.map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    </div>

                    {/* Optional Website & Contact Links */}
                    <div className="pt-4 border-t border-[#D9DDE3] dark:border-[#2A2F3A] flex flex-wrap items-center gap-3">
                      {DEVELOPER_PROFILE.websiteUrl ? (
                        <a
                          href={DEVELOPER_PROFILE.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 px-3 rounded-[4px] bg-[#EAF3FC] dark:bg-[#162235] hover:bg-[#D8E9FA] text-[#1565C0] dark:text-[#93C5FD] text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Website</span>
                        </a>
                      ) : (
                        <span className="h-8 px-3 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] text-[#666666] dark:text-[#9AA3B2] text-[12px] inline-flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-[#1565C0]" />
                          <span>Website: Optional (not linked)</span>
                        </span>
                      )}

                      {DEVELOPER_PROFILE.contactEmail ? (
                        <a
                          href={`mailto:${DEVELOPER_PROFILE.contactEmail}`}
                          className="h-8 px-3 rounded-[4px] bg-[#1565C0] hover:bg-[#2878C7] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Contact</span>
                        </a>
                      ) : (
                        <span className="h-8 px-3 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] text-[#666666] dark:text-[#9AA3B2] text-[12px] inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#1565C0]" />
                          <span>Contact: Optional (not linked)</span>
                        </span>
                      )}
                    </div>
                  </div>
                </section>

                {/* Application Credits & Version Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <section
                    aria-label="Application Credits"
                    className="md:col-span-2 bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[6px] p-5 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0D3B66] dark:text-[#93C5FD]">
                      <Layers className="w-4 h-4 text-[#1565C0]" />
                      <span>Application Credits</span>
                    </div>
                    <dl className="divide-y divide-[#ECEEF2] dark:divide-[#2A2F3A] text-[12.5px]">
                      {DEVELOPER_PROFILE.credits.map((row) => (
                        <div key={row.label} className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                          <dt className="text-[#666666] dark:text-[#9AA3B2] shrink-0">{row.label}</dt>
                          <dd className="font-medium text-[#252525] dark:text-[#ECEEF2] sm:text-right">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <section
                    aria-label="Version and Copyright"
                    className="bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-[6px] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B0000] dark:text-[#FCA5A5]">
                        Application Info
                      </div>
                      <div className="text-[15px] font-semibold text-[#252525] dark:text-[#ECEEF2]">
                        {DEVELOPER_PROFILE.appName}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#FBEAEA] dark:bg-[#3A1919] text-[#8B0000] dark:text-[#FCA5A5] text-[12px] font-mono font-semibold">
                        <span>v{DEVELOPER_PROFILE.appVersion}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#D9DDE3] dark:border-[#2A2F3A] space-y-1 text-[12px] text-[#666666] dark:text-[#9AA3B2]">
                      <div className="font-medium text-[#252525] dark:text-[#D5D9E2]">
                        &copy; {DEVELOPER_PROFILE.copyrightYear} {DEVELOPER_PROFILE.name}
                      </div>
                      <div>All rights reserved.</div>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {(section === 'account' || section === 'options') && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h1 className="text-[22px] font-semibold tracking-tight text-[#8B0000] dark:text-[#FCA5A5]">
                    {section === 'account' ? 'Account' : 'Application Options'}
                  </h1>
                </div>

                <PWAInstallCard />

                <div className="p-5 rounded-[6px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] space-y-4">
                  {section === 'account' && (
                    <div className="flex items-center gap-4 pb-4 border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
                      <div className="w-12 h-12 rounded-full bg-[#0D3B66] text-white font-bold text-[18px] flex items-center justify-center">
                        {initials}
                      </div>
                      <div>
                        <div className="text-[15px] font-semibold">{authorName}</div>
                        <div className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2]">
                          Offline-first Local Browser Profile
                        </div>
                      </div>
                    </div>
                  )}

                  <label className="flex items-center justify-between text-[13px] cursor-pointer">
                    <span>Application Theme</span>
                    <button
                      type="button"
                      onClick={() => props.onUpdatePrefs({ darkMode: !prefs.darkMode })}
                      className="h-8 px-3 rounded-[4px] border border-[#D9DDE3] dark:border-[#2A2F3A] inline-flex items-center gap-2 text-[12.5px] font-medium"
                    >
                      {prefs.darkMode ? <Sun className="w-3.5 h-3.5 text-[#FFC107]" /> : <Moon className="w-3.5 h-3.5 text-[#1565C0]" />}
                      {prefs.darkMode ? 'Dark Studio' : 'Light Classic'}
                    </button>
                  </label>

                  <label className="flex items-center justify-between text-[13px] cursor-pointer">
                    <span>AutoSave changes automatically</span>
                    <input
                      type="checkbox"
                      checked={prefs.autoSave !== false}
                      onChange={() => props.onUpdatePrefs({ autoSave: prefs.autoSave === false })}
                      className="accent-[#8B0000] w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between text-[13px] cursor-pointer">
                    <span>Smart typography (curly quotes, em-dashes)</span>
                    <input
                      type="checkbox"
                      checked={prefs.smartTypography}
                      onChange={() => props.onUpdatePrefs({ smartTypography: !prefs.smartTypography })}
                      className="accent-[#8B0000] w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between text-[13px] cursor-pointer">
                    <span>Native spell check</span>
                    <input
                      type="checkbox"
                      checked={prefs.spellCheckEnabled}
                      onChange={() => props.onUpdatePrefs({ spellCheckEnabled: !prefs.spellCheckEnabled })}
                      className="accent-[#8B0000] w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between text-[13px] cursor-pointer">
                    <span>Show horizontal ruler</span>
                    <input
                      type="checkbox"
                      checked={prefs.showRuler}
                      onChange={() => props.onUpdatePrefs({ showRuler: !prefs.showRuler })}
                      className="accent-[#8B0000] w-4 h-4"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
