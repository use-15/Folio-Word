import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  GitCompare,
  MessageSquare,
  Plus,
  SpellCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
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

interface RightDrawerProps {
  open: boolean;
  tab: RightDrawerTab;
  onTabChange: (tab: RightDrawerTab) => void;
  onClose: () => void;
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
}

export function RightDrawer(props: RightDrawerProps) {
  const { open, tab, onTabChange, onClose } = props;
  const [dictInput, setDictInput] = useState('');
  const [dictSearch, setDictSearch] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [commentFilter, setCommentFilter] = useState<'active' | 'resolved' | 'all'>('active');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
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

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className="no-print lg:hidden fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]"
      />

      <aside
        aria-label="Proofreading, dictionary, and comments"
        className="no-print fixed lg:static inset-y-0 right-0 z-40 w-[300px] max-w-[90vw] bg-white dark:bg-[#161b24] border-l border-[#e2e5eb] dark:border-[#262d3b] flex flex-col shrink-0 shadow-xl lg:shadow-none transition-colors"
      >
        <div className="px-3 pt-2.5 pb-0 border-b border-[#e2e5eb] dark:border-[#262d3b] shrink-0">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[13.5px] font-semibold text-[#141821] dark:text-[#e8ecf4]">Review</h2>
            <button
              type="button"
              aria-label="Close review drawer"
              onClick={onClose}
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1 text-[12px] font-medium">
            {(
              [
                { id: 'proofread', label: 'Proofread' },
                { id: 'dictionary', label: 'Dictionary' },
                { id: 'comments', label: `Comments${props.comments.filter((c) => !c.resolved).length ? ` (${props.comments.filter((c) => !c.resolved).length})` : ''}` },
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

        <div className="flex-1 overflow-y-auto p-3">
          {tab === 'proofread' && (
            <div className="space-y-4">
              <div className="space-y-2.5 p-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b]">
                <label className="flex items-center justify-between text-[12.5px] text-[#141821] dark:text-[#e8ecf4] cursor-pointer">
                  <span>Native spell check</span>
                  <input
                    type="checkbox"
                    checked={props.spellCheckEnabled}
                    onChange={props.onToggleSpellCheck}
                    className="accent-[#1d4ed8] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-[12.5px] text-[#141821] dark:text-[#e8ecf4] cursor-pointer">
                  <span>Smart typography</span>
                  <input
                    type="checkbox"
                    checked={props.smartTypography}
                    onChange={props.onToggleSmartTypography}
                    className="accent-[#1d4ed8] w-4 h-4"
                  />
                </label>
                <div className="pt-1 border-t border-[#e2e5eb] dark:border-[#262d3b]">
                  <label className="block text-[11px] text-[#5c6475] dark:text-[#94a3b8] mb-1">
                    Document language
                  </label>
                  <select
                    value={props.language}
                    onChange={(e) => props.onLanguageChange(e.target.value)}
                    className="w-full h-8 px-2 text-[12px] bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] rounded-md text-[#141821] dark:text-[#e8ecf4]"
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(props.onToggleTrackChanges || props.onOpenCompare) && (
                <div className="space-y-2 p-3 rounded-lg bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b]">
                  {props.onToggleTrackChanges && (
                    <label className="flex items-center justify-between text-[12.5px] text-[#141821] dark:text-[#e8ecf4] cursor-pointer">
                      <span>Track changes (suggesting)</span>
                      <input
                        type="checkbox"
                        checked={Boolean(props.trackChanges)}
                        onChange={props.onToggleTrackChanges}
                        className="accent-[#1d4ed8] w-4 h-4"
                      />
                    </label>
                  )}
                  {(props.onAcceptAllChanges || props.onRejectAllChanges) && (
                    <div className="flex items-center gap-1.5 pt-1">
                      {props.onAcceptAllChanges && (
                        <button
                          type="button"
                          onClick={props.onAcceptAllChanges}
                          className="flex-1 h-7 rounded bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 text-[11.5px] font-medium hover:bg-emerald-600/20"
                        >
                          Accept all
                        </button>
                      )}
                      {props.onRejectAllChanges && (
                        <button
                          type="button"
                          onClick={props.onRejectAllChanges}
                          className="flex-1 h-7 rounded bg-red-600/10 text-red-700 dark:text-red-400 text-[11.5px] font-medium hover:bg-red-600/20"
                        >
                          Reject all
                        </button>
                      )}
                    </div>
                  )}
                  {props.onOpenCompare && (
                    <button
                      type="button"
                      onClick={props.onOpenCompare}
                      className="w-full h-8 rounded-md border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#161b24] text-[12px] font-medium text-[#141821] dark:text-[#e8ecf4] inline-flex items-center justify-center gap-1.5 hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                      Compare documents
                    </button>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-semibold text-[#141821] dark:text-[#e8ecf4]">
                    Suggestions
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#5c6475] dark:text-[#94a3b8]">
                    {props.issues.length} found
                  </span>
                </div>

                {props.issues.length === 0 ? (
                  <div className="text-center py-6 px-3 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-[#f8f9fb] dark:bg-[#0e1117]">
                    <SpellCheck className="w-5 h-5 text-[#15803d] dark:text-[#4ade80] mx-auto mb-1.5" />
                    <p className="text-[12.5px] font-medium text-[#141821] dark:text-[#e8ecf4]">Looking clean</p>
                    <p className="text-[11.5px] text-[#5c6475] dark:text-[#94a3b8] mt-0.5">
                      No repeated words, spacing slips, or unmatched parentheses found.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {props.issues.map((issue) => (
                      <div
                        key={issue.id}
                        className="p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[12px] font-medium ${
                              issue.severity === 'spelling' ? 'text-[#dc2626] dark:text-[#f87171]' : 'text-[#b45309] dark:text-[#fbbf24]'
                            }`}
                          >
                            {issue.label}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8] font-mono truncate">
                          {issue.excerpt}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          {issue.suggestion && (
                            <button
                              type="button"
                              onClick={() => props.onFixIssue(issue)}
                              className="px-2 py-1 rounded bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] text-[11px] font-medium"
                            >
                              Replace with “{issue.suggestion.trim()}”
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => props.onIgnoreIssueWord(issue.wordKey)}
                            className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4]"
                          >
                            Ignore
                          </button>
                          {issue.kind === 'repeated-word' && (
                            <button
                              type="button"
                              onClick={() => props.onAddIssueToDictionary(issue.wordKey)}
                              className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4]"
                            >
                              Whitelist
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'dictionary' && (
            <div className="space-y-3">
              <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8] leading-snug">
                Store brand names, technical terms, and acronyms ignored by the proofreading scanner.
              </p>

              <div className="flex items-center gap-1.5">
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
                  placeholder="Add custom word"
                  className="flex-1 min-w-0 h-8 px-2.5 text-[12.5px] bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] rounded-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (dictInput.trim()) {
                      props.onAddDictionaryWord(dictInput.trim());
                      setDictInput('');
                    }
                  }}
                  className="h-8 px-2.5 rounded-md bg-[#1d4ed8] text-white inline-flex items-center gap-1 text-[12px] font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => dictFileRef.current?.click()}
                  className="flex-1 h-7 rounded-md border border-[#e2e5eb] dark:border-[#262d3b] text-[11.5px] font-medium text-[#374151] dark:text-[#cbd5e1] inline-flex items-center justify-center gap-1 hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                >
                  <Upload className="w-3 h-3" />
                  Import list
                </button>
                <button
                  type="button"
                  onClick={() => exportDictionaryFile(props.customDictionary)}
                  className="flex-1 h-7 rounded-md border border-[#e2e5eb] dark:border-[#262d3b] text-[11.5px] font-medium text-[#374151] dark:text-[#cbd5e1] inline-flex items-center justify-center gap-1 hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]"
                >
                  <Download className="w-3 h-3" />
                  Export .txt
                </button>
                <input
                  ref={dictFileRef}
                  type="file"
                  accept=".txt,.json,.csv"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const raw = await file.text();
                      props.onImportDictionaryWords(parseDictionaryText(raw));
                    }
                    e.target.value = '';
                  }}
                />
              </div>

              <input
                type="text"
                value={dictSearch}
                onChange={(e) => setDictSearch(e.target.value)}
                placeholder={`Search ${props.customDictionary.length} words`}
                className="w-full h-8 px-2.5 text-[12px] bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] rounded-md"
              />

              <div className="space-y-1">
                {filteredDict.map((word) => (
                  <div
                    key={word}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#eef0f4] dark:border-[#262d3b] text-[12.5px]"
                  >
                    <span className="text-[#141821] dark:text-[#e8ecf4] truncate">{word}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${word}`}
                      onClick={() => props.onRemoveDictionaryWord(word)}
                      className="text-[#94a3b8] hover:text-[#dc2626] p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {filteredDict.length === 0 && (
                  <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8] py-4 text-center">No words found.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'comments' && (
            <div className="space-y-3">
              {/* New comment composer */}
              <div className="p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] bg-[#f8f9fb] dark:bg-[#0e1117] space-y-2">
                {props.selectedQuote && (
                  <p className="text-[11.5px] italic text-[#5c6475] dark:text-[#94a3b8] line-clamp-2">
                    “{props.selectedQuote}”
                  </p>
                )}
                <textarea
                  rows={2}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Write a comment or note…"
                  className="w-full p-2 text-[12.5px] bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] rounded-md resize-none focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!newCommentText.trim()}
                    onClick={() => {
                      props.onCreateComment(newCommentText.trim());
                      setNewCommentText('');
                    }}
                    className="h-7 px-3 rounded-md bg-[#1d4ed8] text-white text-[12px] font-medium disabled:opacity-40"
                  >
                    Post
                  </button>
                </div>
              </div>

              {/* Filter tabs */}
              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-[#f4f5f7] dark:bg-[#0e1117]">
                {(['active', 'resolved', 'all'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCommentFilter(f)}
                    className={`h-7 rounded text-[11.5px] font-medium capitalize ${
                      commentFilter === f
                        ? 'bg-white dark:bg-[#1f2633] text-[#141821] dark:text-[#e8ecf4] shadow-sm'
                        : 'text-[#5c6475] dark:text-[#94a3b8]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {filteredComments.length === 0 ? (
                <div className="text-center py-6 px-2">
                  <MessageSquare className="w-5 h-5 text-[#94a3b8] mx-auto mb-1.5" />
                  <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8]">No {commentFilter === 'all' ? '' : `${commentFilter} `}comments yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredComments.map((c) => (
                    <div
                      key={c.id}
                      className={`p-2.5 rounded-lg border border-[#e2e5eb] dark:border-[#262d3b] space-y-2 ${
                        c.resolved
                          ? 'bg-[#f8f9fb] dark:bg-[#0e1117]/60 opacity-80'
                          : 'bg-white dark:bg-[#0e1117]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[12px] font-semibold text-[#141821] dark:text-[#e8ecf4]">{c.author}</span>
                          <span className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] ml-1.5 tabular-nums">
                            {formatDateTime(c.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            title={c.resolved ? 'Reopen' : 'Resolve'}
                            onClick={() => props.onToggleResolveComment(c.id)}
                            className={`p-1 rounded ${
                              c.resolved ? 'text-[#15803d] dark:text-[#4ade80]' : 'text-[#94a3b8] hover:text-[#15803d]'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete comment"
                            onClick={() => props.onDeleteComment(c.id)}
                            className="p-1 rounded text-[#94a3b8] hover:text-[#dc2626]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {c.quote && (
                        <button
                          type="button"
                          title="Jump to highlighted text"
                          onClick={() => props.onJumpToCommentAnchor?.(c.id)}
                          className="text-left text-[11.5px] italic text-[#1d4ed8] dark:text-[#60a5fa] hover:underline line-clamp-2"
                        >
                          “{c.quote}”
                        </button>
                      )}
                      <p className="text-[12.5px] text-[#141821] dark:text-[#e8ecf4] leading-snug">{c.text}</p>

                      {c.replies.length > 0 && (
                        <div className="pt-1.5 border-t border-[#eef0f4] dark:border-[#262d3b] space-y-1.5 pl-2">
                          {c.replies.map((r) => (
                            <div key={r.id} className="text-[12px]">
                              <span className="font-medium text-[#141821] dark:text-[#e8ecf4]">{r.author}: </span>
                              <span className="text-[#374151] dark:text-[#cbd5e1]">{r.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {!c.resolved && (
                        <div className="flex items-center gap-1 pt-1">
                          <input
                            type="text"
                            value={replyDrafts[c.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              const val = (replyDrafts[c.id] || '').trim();
                              if (e.key === 'Enter' && val) {
                                props.onReplyComment(c.id, val);
                                setReplyDrafts((prev) => ({ ...prev, [c.id]: '' }));
                              }
                            }}
                            placeholder="Reply…"
                            className="flex-1 min-w-0 h-7 px-2 text-[11.5px] bg-[#f8f9fb] dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] rounded"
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
                            className="h-7 px-2 text-[11.5px] font-medium text-[#1d4ed8] dark:text-[#60a5fa] hover:bg-[#eff4ff] dark:hover:bg-[#1e293b] rounded"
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
        </div>
      </aside>
    </>
  );
}
