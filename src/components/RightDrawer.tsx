import { useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  CheckCircle2,
  Download,
  GitCompare,
  HelpCircle,
  MessageSquare,
  Plus,
  Search,
  SlidersHorizontal,
  SpellCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CELL_SHADING_SWATCHES,
  LANGUAGE_OPTIONS,
  type DocumentComment,
  type RightDrawerTab,
} from '../types/editor';
import {
  exportDictionaryFile,
  parseDictionaryText,
  type ProofreadIssue,
} from '../lib/proofread';
import { formatDateTime } from '../lib/storage';
import { applyTableBorders, setCellVerticalAlign } from '../lib/tableActions';

const THESAURUS_MAP: Record<string, string[]> = {
  important: ['significant', 'essential', 'critical', 'pivotal', 'notable', 'vital'],
  improve: ['enhance', 'refine', 'elevate', 'optimize', 'strengthen', 'advance'],
  show: ['demonstrate', 'illustrate', 'reveal', 'display', 'indicate', 'present'],
  use: ['utilize', 'employ', 'apply', 'leverage', 'adopt', 'deploy'],
  result: ['outcome', 'finding', 'conclusion', 'effect', 'consequence'],
  fast: ['rapid', 'swift', 'efficient', 'prompt', 'accelerated'],
  good: ['effective', 'strong', 'favorable', 'robust', 'reliable', 'solid'],
  large: ['substantial', 'considerable', 'extensive', 'major', 'significant'],
  small: ['minimal', 'compact', 'modest', 'minor', 'negligible'],
  create: ['develop', 'produce', 'construct', 'generate', 'establish'],
  help: ['assist', 'support', 'facilitate', 'enable', 'aid'],
  change: ['modify', 'adjust', 'transform', 'revise', 'alter'],
  analysis: ['evaluation', 'examination', 'assessment', 'investigation', 'review'],
  method: ['approach', 'technique', 'procedure', 'strategy', 'framework'],
  data: ['evidence', 'metrics', 'figures', 'information', 'records'],
  model: ['architecture', 'framework', 'system', 'representation', 'prototype'],
  efficiency: ['effectiveness', 'productivity', 'performance', 'throughput'],
};

interface RightDrawerProps {
  open: boolean;
  tab: RightDrawerTab;
  onTabChange: (tab: RightDrawerTab) => void;
  onClose: () => void;
  editor: Editor | null;
  // Proofread
  spellCheckEnabled: boolean;
  onToggleSpellCheck: () => void;
  smartTypography: boolean;
  onToggleSmartTypography: () => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  issues: ProofreadIssue[];
  onIgnoreIssueWord: (wordKey: string) => void;
  onAddIssueToDictionary: (word: string) => void;
  onFixIssue: (issue: ProofreadIssue) => void;
  // Dictionary
  customDictionary: string[];
  onAddDictionaryWord: (word: string) => void;
  onRemoveDictionaryWord: (word: string) => void;
  onImportDictionaryWords: (words: string[]) => void;
  // Comments
  comments: DocumentComment[];
  onCreateComment: (text: string) => void;
  onReplyComment: (commentId: string, text: string) => void;
  onToggleResolveComment: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
  selectedQuote: string;
  // Track changes & compare
  trackChanges?: boolean;
  onToggleTrackChanges?: () => void;
  onAcceptAllChanges?: () => void;
  onRejectAllChanges?: () => void;
  onJumpToCommentAnchor?: (commentId: string) => void;
  onOpenCompare?: () => void;
  onReplaceSelection?: (word: string) => void;
  onOpenShortcuts?: () => void;
}

export function RightDrawer(props: RightDrawerProps) {
  const { open, tab, onTabChange, onClose, editor } = props;
  const [dictInput, setDictInput] = useState('');
  const [dictSearch, setDictSearch] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [commentFilter, setCommentFilter] = useState<'active' | 'resolved' | 'all'>('active');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [thesaurusQuery, setThesaurusQuery] = useState('');
  const [helpQuery, setHelpQuery] = useState('');
  const dictFileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const filteredDict = props.customDictionary
    .filter((w) => w.toLowerCase().includes(dictSearch.toLowerCase()))
    .sort((a, b) => a.localeCompare(b));

  const filteredComments = props.comments.filter((c) => {
    if (commentFilter === 'active') return !c.resolved;
    if (commentFilter === 'resolved') return c.resolved;
    return true;
  });

  const activeCommentsCount = props.comments.filter((c) => !c.resolved).length;
  const inTable = Boolean(editor?.isActive('table'));
  const onImage = Boolean(editor?.isActive('image'));
  const lookupWord = (thesaurusQuery || props.selectedQuote.split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, '');
  const synonyms = THESAURUS_MAP[lookupWord] || [];

  const helpTopics = [
    { q: 'Tables & borders', a: 'Click Insert → Table to pick grid dimensions. Click inside any table to reveal contextual Table Design & Table Layout tabs.' },
    { q: 'Headers, footers & page numbers', a: 'Double-click the header or footer on the A4 sheet, or go to Insert → Header / Footer / Page #.' },
    { q: 'Citations & bibliography', a: 'Open References → Citations to manage sources in APA, MLA, Chicago, IEEE, or Harvard styles.' },
    { q: 'Freehand drawing & ink', a: 'Select the Draw tab to annotate directly over pages with Pen, Pencil, Highlighter, Eraser, Ruler, and Ink to Shape.' },
    { q: 'Mail Merge', a: 'Open Mailings → Recipients to add contacts, insert «FirstName» / «Company» fields, and preview personalized documents.' },
    { q: 'Track Changes & compare', a: 'Toggle Review → Track Changes to record redline insertions/deletions and switch Display for Review markup modes.' },
    { q: 'Keyboard shortcuts', a: 'Press Ctrl+Shift+P for Tell Me search, Ctrl+S to save, Ctrl+F to find, Ctrl+B/I/U for formatting, Ctrl+K for links.' },
  ].filter((t) => !helpQuery || t.q.toLowerCase().includes(helpQuery.toLowerCase()) || t.a.toLowerCase().includes(helpQuery.toLowerCase()));

  const tabs: Array<{ id: RightDrawerTab; label: string }> = [
    { id: 'properties', label: 'Format' },
    { id: 'comments', label: activeCommentsCount ? `Comments (${activeCommentsCount})` : 'Comments' },
    { id: 'proofread', label: 'Proofread' },
    { id: 'dictionary', label: 'Dict' },
    { id: 'thesaurus', label: 'Thesaurus' },
    { id: 'help', label: 'Help' },
  ];

  return (
    <>
      <div
        onClick={onClose}
        className="no-print lg:hidden fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]"
      />

      <aside
        aria-label="Contextual inspector panel"
        className="no-print fixed lg:static inset-y-0 right-0 z-40 w-[304px] max-w-[90vw] bg-white dark:bg-[#1A1D24] border-l border-[#D9DDE3] dark:border-[#2A2F3A] flex flex-col shrink-0 shadow-xl lg:shadow-none transition-colors"
      >
        <div className="shrink-0">
          <div className="flex items-center justify-between px-3 py-2 bg-[#EAF3FC] dark:bg-[#162235] border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
            <div className="flex items-center gap-1.5 min-w-0">
              <SlidersHorizontal className="w-4 h-4 text-[#1565C0] dark:text-[#60A5FA] shrink-0" />
              <h2 className="text-[13px] font-semibold text-[#0D3B66] dark:text-[#93C5FD] truncate">
                {tab === 'properties'
                  ? onImage
                    ? 'Format Picture'
                    : inTable
                      ? 'Table Properties'
                      : 'Format Text'
                  : tab === 'comments'
                    ? 'Comments'
                    : tab === 'proofread'
                      ? 'Editor & Proofing'
                      : tab === 'dictionary'
                        ? 'Dictionary'
                        : tab === 'thesaurus'
                          ? 'Thesaurus'
                          : 'Word Help'}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close contextual panel"
              onClick={onClose}
              className="w-6 h-6 rounded-[4px] inline-flex items-center justify-center text-[#0D3B66] dark:text-[#93C5FD] hover:bg-white/70 dark:hover:bg-[#23324B]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-0.5 px-1 overflow-x-auto no-scrollbar border-b border-[#D9DDE3] dark:border-[#2A2F3A] text-[11px] font-medium bg-white dark:bg-[#1A1D24]">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-selected={tab === item.id}
                onClick={() => onTabChange(item.id)}
                className={`relative px-2 py-2 whitespace-nowrap transition-colors shrink-0 border-b-2 ${
                  tab === item.id
                    ? 'text-[#1565C0] dark:text-[#60A5FA] font-semibold border-[#1565C0]'
                    : 'text-[#666666] dark:text-[#9AA3B2] hover:text-[#252525] dark:hover:text-[#ECEEF2] border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 text-[#252525] dark:text-[#ECEEF2]">
          {/* CONTEXTUAL PROPERTIES */}
          {tab === 'properties' && editor && (
            <div className="space-y-4">
              {onImage ? (
                <div className="space-y-3">
                  <div className="text-[12px] font-semibold text-[#1565C0]">Image Width</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['25%', '50%', '75%', '100%'].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => editor.chain().focus().updateAttributes('image', { width: w }).run()}
                        className="h-8 rounded border border-[#D9DDE3] hover:border-[#8B0000] text-[12px] font-mono"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                  <div className="text-[12px] font-semibold text-[#1565C0]">Alignment</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['left', 'center', 'right'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => editor.chain().focus().updateAttributes('image', { align: a }).run()}
                        className="h-8 rounded border border-[#D9DDE3] hover:border-[#1565C0] text-[12px] capitalize"
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-[11.5px] text-[#666666] mb-1">Alt text (Accessibility)</label>
                    <input
                      type="text"
                      defaultValue={(editor.getAttributes('image').alt as string) || ''}
                      onBlur={(e) => editor.chain().focus().updateAttributes('image', { alt: e.target.value }).run()}
                      placeholder="Describe image…"
                      className="w-full h-8 px-2.5 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]"
                    />
                  </div>
                </div>
              ) : inTable ? (
                <div className="space-y-3">
                  <div className="text-[12px] font-semibold text-[#1565C0]">Cell Shading</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {CELL_SHADING_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        style={{ backgroundColor: hex }}
                        onClick={() => editor.chain().focus().updateAttributes('tableCell', { backgroundColor: hex }).run()}
                        className="h-6 rounded border border-black/15"
                      />
                    ))}
                  </div>
                  <div className="text-[12px] font-semibold text-[#1565C0]">Borders</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['solid', 'dashed', 'none'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => applyTableBorders(editor, st, st === 'none' ? 'transparent' : '#8B0000')}
                        className="h-8 rounded border border-[#D9DDE3] text-[12px] capitalize hover:bg-[#FBEAEA]"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <div className="text-[12px] font-semibold text-[#1565C0]">Vertical Alignment</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['top', 'middle', 'bottom'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setCellVerticalAlign(editor, v)}
                        className="h-8 rounded border border-[#D9DDE3] text-[12px] capitalize hover:bg-[#EAF3FC]"
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-[12.5px]">
                  <p className="text-[#666666] leading-relaxed">
                    Select text, an image, or place your cursor inside a table to view contextual formatting options.
                  </p>
                  <div className="p-3 rounded-lg bg-[#EAF3FC] dark:bg-[#162235] border border-[#1565C0]/20 space-y-1.5">
                    <div className="font-semibold text-[#0D3B66] dark:text-[#93C5FD]">Active Selection</div>
                    <div className="text-[11.5px] font-mono">
                      Font: {(editor.getAttributes('textStyle').fontFamily as string) || 'Arial (Default)'}
                    </div>
                    <div className="text-[11.5px] font-mono">
                      Size: {(editor.getAttributes('textStyle').fontSize as string) || '11pt'}
                    </div>
                    <div className="text-[11.5px] font-mono">
                      Block: {editor.isActive('heading') ? `Heading ${editor.getAttributes('heading').level}` : editor.isActive('blockquote') ? 'Quote' : 'Paragraph'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PROOFREAD */}
          {tab === 'proofread' && (
            <div className="space-y-4">
              <div className="space-y-2.5 p-3 rounded-lg bg-[#F8F9FB] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A]">
                <label className="flex items-center justify-between text-[12.5px] cursor-pointer">
                  <span>Native spell check</span>
                  <input type="checkbox" checked={props.spellCheckEnabled} onChange={props.onToggleSpellCheck} className="accent-[#8B0000] w-4 h-4" />
                </label>
                <label className="flex items-center justify-between text-[12.5px] cursor-pointer">
                  <span>Smart typography</span>
                  <input type="checkbox" checked={props.smartTypography} onChange={props.onToggleSmartTypography} className="accent-[#8B0000] w-4 h-4" />
                </label>
                <div className="pt-1 border-t border-[#D9DDE3] dark:border-[#2A2F3A]">
                  <label className="block text-[11px] text-[#666666] mb-1">Language</label>
                  <select
                    value={props.language}
                    onChange={(e) => props.onLanguageChange(e.target.value)}
                    className="w-full h-8 px-2 text-[12px] bg-white dark:bg-[#1E2129] border border-[#D9DDE3] rounded"
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.code} value={lang.code}>{lang.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(props.onToggleTrackChanges || props.onOpenCompare) && (
                <div className="space-y-2 p-3 rounded-lg bg-[#F8F9FB] dark:bg-[#14161A] border border-[#D9DDE3] dark:border-[#2A2F3A]">
                  {props.onToggleTrackChanges && (
                    <label className="flex items-center justify-between text-[12.5px] cursor-pointer">
                      <span>Track Changes</span>
                      <input type="checkbox" checked={Boolean(props.trackChanges)} onChange={props.onToggleTrackChanges} className="accent-[#FFC107] w-4 h-4" />
                    </label>
                  )}
                  <div className="flex gap-1.5">
                    {props.onAcceptAllChanges && (
                      <button type="button" onClick={props.onAcceptAllChanges} className="flex-1 h-7 rounded bg-emerald-600/15 text-emerald-800 text-[11.5px] font-medium">
                        Accept All
                      </button>
                    )}
                    {props.onRejectAllChanges && (
                      <button type="button" onClick={props.onRejectAllChanges} className="flex-1 h-7 rounded bg-[#FBEAEA] text-[#8B0000] text-[11.5px] font-medium">
                        Reject All
                      </button>
                    )}
                  </div>
                  {props.onOpenCompare && (
                    <button type="button" onClick={props.onOpenCompare} className="w-full h-8 rounded border border-[#1565C0]/40 text-[#1565C0] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#EAF3FC]">
                      <GitCompare className="w-3.5 h-3.5" />
                      Compare Documents
                    </button>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-semibold">Suggestions</span>
                  <span className="text-[11px] font-mono text-[#666666]">{props.issues.length} found</span>
                </div>
                {props.issues.length === 0 ? (
                  <div className="text-center py-6 px-3 rounded-lg border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]">
                    <SpellCheck className="w-5 h-5 text-[#15803D] mx-auto mb-1.5" />
                    <p className="text-[12.5px] font-medium">Document looks clean</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {props.issues.map((issue) => (
                      <div key={issue.id} className="p-2.5 rounded-lg border border-[#D9DDE3] bg-white dark:bg-[#14161A] space-y-1.5">
                        <div className={`text-[12px] font-medium ${issue.severity === 'spelling' ? 'text-[#8B0000]' : 'text-[#B45309]'}`}>
                          {issue.label}
                        </div>
                        <p className="text-[12px] font-mono text-[#666666] truncate">{issue.excerpt}</p>
                        <div className="flex items-center gap-2 pt-0.5">
                          {issue.suggestion && (
                            <button
                              type="button"
                              onClick={() => props.onFixIssue(issue)}
                              className="px-2 py-0.5 rounded bg-[#EAF3FC] text-[#1565C0] text-[11px] font-medium"
                            >
                              Use “{issue.suggestion.trim()}”
                            </button>
                          )}
                          <button type="button" onClick={() => props.onIgnoreIssueWord(issue.wordKey)} className="text-[11px] text-[#666666] hover:underline">
                            Ignore
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DICTIONARY */}
          {tab === 'dictionary' && (
            <div className="space-y-3">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={dictInput}
                  onChange={(e) => setDictInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && dictInput.trim()) {
                      props.onAddDictionaryWord(dictInput.trim());
                      setDictInput('');
                    }
                  }}
                  placeholder="Add custom term…"
                  className="flex-1 h-8 px-2.5 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (dictInput.trim()) {
                      props.onAddDictionaryWord(dictInput.trim());
                      setDictInput('');
                    }
                  }}
                  className="h-8 px-2.5 rounded bg-[#8B0000] text-white text-[12px] font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => dictFileRef.current?.click()} className="flex-1 h-7 rounded border border-[#D9DDE3] text-[11.5px] inline-flex items-center justify-center gap-1">
                  <Upload className="w-3 h-3" /> Import
                </button>
                <button type="button" onClick={() => exportDictionaryFile(props.customDictionary)} className="flex-1 h-7 rounded border border-[#D9DDE3] text-[11.5px] inline-flex items-center justify-center gap-1">
                  <Download className="w-3 h-3" /> Export
                </button>
                <input
                  ref={dictFileRef}
                  type="file"
                  accept=".txt,.json,.csv"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) props.onImportDictionaryWords(parseDictionaryText(await file.text()));
                    e.target.value = '';
                  }}
                />
              </div>
              <input
                type="text"
                value={dictSearch}
                onChange={(e) => setDictSearch(e.target.value)}
                placeholder={`Filter ${props.customDictionary.length} terms…`}
                className="w-full h-8 px-2.5 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]"
              />
              <div className="space-y-1">
                {filteredDict.map((w) => (
                  <div key={w} className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#F8F9FB] dark:bg-[#14161A] border border-[#D9DDE3] text-[12.5px]">
                    <span className="truncate">{w}</span>
                    <button type="button" onClick={() => props.onRemoveDictionaryWord(w)} className="text-[#9AA3B2] hover:text-[#8B0000]">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMMENTS */}
          {tab === 'comments' && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-lg border border-[#FFC107] bg-[#FFF4CC]/55 dark:bg-[#3A2E0D]/40 space-y-2">
                {props.selectedQuote && (
                  <p className="text-[11.5px] italic text-[#666666] line-clamp-2">“{props.selectedQuote}”</p>
                )}
                <textarea
                  rows={2}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Add comment or annotation…"
                  className="w-full p-2 text-[12.5px] bg-white dark:bg-[#14161A] border border-[#D9DDE3] rounded resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!newCommentText.trim()}
                    onClick={() => {
                      props.onCreateComment(newCommentText.trim());
                      setNewCommentText('');
                    }}
                    className="h-7 px-3 rounded bg-[#8B0000] text-white text-[12px] font-medium disabled:opacity-40"
                  >
                    Post
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-[#F3F4F6] dark:bg-[#14161A]">
                {(['active', 'resolved', 'all'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCommentFilter(f)}
                    className={`h-7 rounded text-[11.5px] font-medium capitalize ${
                      commentFilter === f ? 'bg-white dark:bg-[#232732] shadow-xs text-[#8B0000]' : 'text-[#666666]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {filteredComments.length === 0 ? (
                <div className="text-center py-6">
                  <MessageSquare className="w-5 h-5 text-[#FFC107] mx-auto mb-1.5" />
                  <p className="text-[12px] text-[#666666]">No comments in this view.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredComments.map((c) => (
                    <div key={c.id} className={`p-2.5 rounded-lg border space-y-2 ${c.resolved ? 'border-[#D9DDE3] bg-[#F8F9FB] opacity-75' : 'border-[#FFC107]/70 bg-white dark:bg-[#14161A]'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-[#EAF3FC] text-[#0D3B66] text-[10px] font-bold flex items-center justify-center shrink-0">
                            {c.author.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[12px] font-semibold truncate">{c.author}</div>
                            <div className="text-[10.5px] text-[#666666] tabular-nums">{formatDateTime(c.createdAt)}</div>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button type="button" title={c.resolved ? 'Reopen' : 'Resolve'} onClick={() => props.onToggleResolveComment(c.id)} className={c.resolved ? 'text-[#15803D]' : 'text-[#9AA3B2] hover:text-[#15803D]'}>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" title="Delete" onClick={() => props.onDeleteComment(c.id)} className="text-[#9AA3B2] hover:text-[#8B0000]">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {c.quote && (
                        <button type="button" onClick={() => props.onJumpToCommentAnchor?.(c.id)} className="text-left text-[11.5px] italic text-[#1565C0] hover:underline line-clamp-2">
                          “{c.quote}”
                        </button>
                      )}
                      <p className="text-[12.5px] leading-snug">{c.text}</p>
                      {c.replies.length > 0 && (
                        <div className="pt-1.5 border-t border-[#D9DDE3] space-y-1 pl-2">
                          {c.replies.map((r) => (
                            <div key={r.id} className="text-[11.5px]">
                              <span className="font-semibold">{r.author}: </span>
                              <span>{r.text}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {!c.resolved && (
                        <div className="flex gap-1 pt-1">
                          <input
                            type="text"
                            value={replyDrafts[c.id] || ''}
                            onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              const val = (replyDrafts[c.id] || '').trim();
                              if (e.key === 'Enter' && val) {
                                props.onReplyComment(c.id, val);
                                setReplyDrafts((prev) => ({ ...prev, [c.id]: '' }));
                              }
                            }}
                            placeholder="Reply…"
                            className="flex-1 h-7 px-2 text-[11.5px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#1E2129]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = (replyDrafts[c.id] || '').trim();
                              if (val) {
                                props.onReplyComment(c.id, val);
                                setReplyDrafts((prev) => ({ ...prev, [c.id]: '' }));
                              }
                            }}
                            className="h-7 px-2 text-[11.5px] font-medium text-[#1565C0] hover:bg-[#EAF3FC] rounded"
                          >
                            Send
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* THESAURUS */}
          {tab === 'thesaurus' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#666666] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={thesaurusQuery}
                  onChange={(e) => setThesaurusQuery(e.target.value)}
                  placeholder="Lookup word (e.g. improve, show, result)"
                  className="w-full h-8 pl-8 pr-2.5 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]"
                />
              </div>
              {lookupWord ? (
                <div className="space-y-2">
                  <div className="text-[12px] font-semibold text-[#1565C0]">Synonyms for “{lookupWord}”</div>
                  {synonyms.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {synonyms.map((syn) => (
                        <button
                          key={syn}
                          type="button"
                          onClick={() => props.onReplaceSelection?.(syn)}
                          className="px-2.5 py-1 rounded bg-[#EAF3FC] hover:bg-[#1565C0] hover:text-white text-[#0D3B66] text-[12px] font-medium transition-colors"
                        >
                          {syn}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12px] text-[#666666]">
                      Try common academic terms like: important, improve, show, use, result, fast, good, method, analysis, model, efficiency.
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[12px] text-[#666666]">Select a word in the document or type a word above to see synonyms.</p>
              )}
            </div>
          )}

          {/* HELP */}
          {tab === 'help' && (
            <div className="space-y-3">
              <div className="relative">
                <HelpCircle className="w-3.5 h-3.5 text-[#1565C0] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={helpQuery}
                  onChange={(e) => setHelpQuery(e.target.value)}
                  placeholder="Search help topics…"
                  className="w-full h-8 pl-8 pr-2.5 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]"
                />
              </div>
              <div className="space-y-2">
                {helpTopics.map((t) => (
                  <div key={t.q} className="p-2.5 rounded-lg border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]">
                    <div className="text-[12.5px] font-semibold text-[#8B0000] dark:text-[#FCA5A5]">{t.q}</div>
                    <p className="text-[12px] text-[#666666] dark:text-[#9AA3B2] mt-1 leading-snug">{t.a}</p>
                  </div>
                ))}
              </div>
              {props.onOpenShortcuts && (
                <button type="button" onClick={props.onOpenShortcuts} className="w-full h-8 rounded bg-[#1565C0] text-white text-[12px] font-medium">
                  View All Keyboard Shortcuts
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
