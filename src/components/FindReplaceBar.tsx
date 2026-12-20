import { useEffect, useMemo, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';

interface FindReplaceBarProps {
  editor: Editor;
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

interface TextMatch {
  from: number;
  to: number;
}

function findMatches(
  editor: Editor,
  query: string,
  matchCase: boolean,
  wholeWord: boolean,
  useRegex: boolean,
): TextMatch[] {
  if (!query) return [];
  const matches: TextMatch[] = [];
  const base = useRegex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = wholeWord && !useRegex ? `\\b${base}\\b` : base;
  const flags = matchCase ? 'g' : 'gi';
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
  } catch {
    return [];
  }

  editor.state.doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(node.text)) !== null) {
      if (m[0].length === 0) break;
      matches.push({ from: pos + m.index, to: pos + m.index + m[0].length });
    }
  });

  return matches;
}

export function FindReplaceBar({ editor, open, onClose, onNotify }: FindReplaceBarProps) {
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      editor.commands.clearSearchTerm();
    }
  }, [open, editor]);

  useEffect(() => {
    return () => {
      if (!editor.isDestroyed) {
        editor.commands.clearSearchTerm();
      }
    };
  }, [editor]);

  const matches = useMemo(
    () => (open ? findMatches(editor, query, matchCase, wholeWord, useRegex) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, editor, query, matchCase, wholeWord, useRegex, editor.state.doc],
  );

  useEffect(() => {
    if (matches.length === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= matches.length) {
      setActiveIndex(0);
    }
  }, [matches.length, activeIndex]);

  useEffect(() => {
    if (!open) return;
    editor.commands.setSearchTerm({
      query,
      matchCase,
      wholeWord,
      regex: useRegex,
      activeIndex,
    });
  }, [open, editor, query, matchCase, wholeWord, useRegex, activeIndex]);

  const jumpTo = (index: number) => {
    if (matches.length === 0) return;
    const wrapped = (index + matches.length) % matches.length;
    setActiveIndex(wrapped);
    const target = matches[wrapped];
    editor.chain().focus().setTextSelection({ from: target.from, to: target.to }).scrollIntoView().run();
  };

  const handleReplaceOne = () => {
    if (matches.length === 0) return;
    const target = matches[activeIndex] || matches[0];
    editor
      .chain()
      .focus()
      .insertContentAt({ from: target.from, to: target.to }, replacement)
      .run();
    onNotify('Replaced 1 match');
  };

  const handleReplaceAll = () => {
    if (matches.length === 0) return;
    const count = matches.length;
    const tr = editor.state.tr;
    // Apply from end to start so earlier positions remain valid
    for (let i = matches.length - 1; i >= 0; i--) {
      const m = matches[i];
      tr.insertText(replacement, m.from, m.to);
    }
    editor.view.dispatch(tr);
    onNotify(`Replaced ${count} ${count === 1 ? 'match' : 'matches'}`);
  };

  if (!open) return null;

  return (
    <div
      role="search"
      aria-label="Find and replace"
      className="no-print bg-[#f8f9fb] dark:bg-[#161b24] border-b border-[#e2e5eb] dark:border-[#262d3b] px-3 py-2 flex flex-wrap items-center justify-center gap-2 shrink-0 animate-pop-in transition-colors"
    >
      <div className="flex items-center gap-1.5 bg-white dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] rounded-md px-2 h-8">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              jumpTo(e.shiftKey ? activeIndex - 1 : activeIndex + 1);
            } else if (e.key === 'Escape') {
              onClose();
            }
          }}
          placeholder="Find in document"
          className="w-36 sm:w-44 text-[12.5px] bg-transparent focus:outline-none text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8]"
        />
        <span className="text-[11px] font-mono tabular-nums text-[#5c6475] dark:text-[#94a3b8] min-w-[40px] text-right">
          {query ? `${matches.length > 0 ? activeIndex + 1 : 0}/${matches.length}` : ''}
        </span>
      </div>

      <input
        type="text"
        value={replacement}
        onChange={(e) => setReplacement(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleReplaceOne();
          if (e.key === 'Escape') onClose();
        }}
        placeholder="Replace with"
        className="w-32 sm:w-40 h-8 px-2.5 text-[12.5px] bg-white dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] rounded-md focus:outline-none text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8]"
      />

      <div className="flex items-center gap-1">
        <button
          type="button"
          title="Match case"
          aria-pressed={matchCase}
          onClick={() => setMatchCase((v) => !v)}
          className={`h-8 px-2 rounded-md text-[11.5px] font-medium border transition-colors ${
            matchCase
              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] border-[#bfdbfe] dark:border-[#3b82f6]/40'
              : 'bg-white dark:bg-[#0e1117] text-[#5c6475] dark:text-[#94a3b8] border-[#e2e5eb] dark:border-[#262d3b] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
          }`}
        >
          Aa
        </button>
        <button
          type="button"
          title="Whole word"
          aria-pressed={wholeWord}
          onClick={() => setWholeWord((v) => !v)}
          className={`h-8 px-2 rounded-md text-[11.5px] font-medium border transition-colors ${
            wholeWord
              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] border-[#bfdbfe] dark:border-[#3b82f6]/40'
              : 'bg-white dark:bg-[#0e1117] text-[#5c6475] dark:text-[#94a3b8] border-[#e2e5eb] dark:border-[#262d3b] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
          }`}
        >
          Word
        </button>
        <button
          type="button"
          title="Use regular expression"
          aria-pressed={useRegex}
          onClick={() => setUseRegex((v) => !v)}
          className={`h-8 px-2 rounded-md text-[11.5px] font-mono font-medium border transition-colors ${
            useRegex
              ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] border-[#bfdbfe] dark:border-[#3b82f6]/40'
              : 'bg-white dark:bg-[#0e1117] text-[#5c6475] dark:text-[#94a3b8] border-[#e2e5eb] dark:border-[#262d3b] hover:text-[#141821] dark:hover:text-[#e8ecf4]'
          }`}
        >
          .*
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          title="Previous match"
          disabled={matches.length === 0}
          onClick={() => jumpTo(activeIndex - 1)}
          className="h-8 w-8 rounded-md bg-white dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] inline-flex items-center justify-center text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] disabled:opacity-35"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="Next match"
          disabled={matches.length === 0}
          onClick={() => jumpTo(activeIndex + 1)}
          className="h-8 w-8 rounded-md bg-white dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] inline-flex items-center justify-center text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] disabled:opacity-35"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={matches.length === 0}
          onClick={handleReplaceOne}
          className="h-8 px-2.5 rounded-md bg-white dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[12px] font-medium text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633] disabled:opacity-35 whitespace-nowrap"
        >
          Replace
        </button>
        <button
          type="button"
          disabled={matches.length === 0}
          onClick={handleReplaceAll}
          className="h-8 px-2.5 rounded-md bg-[#141821] dark:bg-[#1d4ed8] text-white text-[12px] font-medium hover:bg-[#2a3140] dark:hover:bg-[#1e40af] disabled:opacity-35 whitespace-nowrap"
        >
          All
        </button>
        <button
          type="button"
          aria-label="Close find and replace"
          onClick={onClose}
          className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#e2e5eb] dark:hover:bg-[#1f2633]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
