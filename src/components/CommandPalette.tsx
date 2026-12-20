import { useEffect, useMemo, useRef, useState } from 'react';
import { Command, Search } from 'lucide-react';

export interface PaletteAction {
  id: string;
  label: string;
  category: string;
  shortcut?: string;
  keywords?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  actions: PaletteAction[];
  onClose: () => void;
}

export function CommandPalette({ open, actions, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) =>
      `${a.label} ${a.category} ${a.keywords || ''}`.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    if (selectedIdx >= filtered.length) setSelectedIdx(0);
  }, [filtered.length, selectedIdx]);

  if (!open) return null;

  const execute = (action: PaletteAction) => {
    onClose();
    action.run();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg rounded-xl bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-2xl overflow-hidden animate-pop-in"
      >
        <div className="flex items-center gap-2.5 px-3.5 h-12 border-b border-[#e2e5eb] dark:border-[#262d3b]">
          <Search className="w-4 h-4 text-[#94a3b8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
                );
              } else if (e.key === 'Enter' && filtered[selectedIdx]) {
                e.preventDefault();
                execute(filtered[selectedIdx]);
              }
            }}
            placeholder="Type a command or action…"
            className="flex-1 text-[13.5px] bg-transparent text-[#141821] dark:text-[#e8ecf4] placeholder:text-[#94a3b8] focus:outline-none"
          />
          <kbd className="hidden sm:inline-block font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[#f4f5f7] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[#5c6475] dark:text-[#94a3b8]">
            Esc
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-[#5c6475] dark:text-[#94a3b8]">
              <Command className="w-5 h-5 mx-auto mb-1.5 opacity-50" />
              No matching commands.
            </div>
          ) : (
            filtered.map((action, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={action.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => execute(action)}
                  className={`w-full px-3 py-2 rounded-lg flex items-center justify-between gap-3 text-left transition-colors ${
                    active
                      ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                      : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium truncate">{action.label}</div>
                    <div className="text-[11px] text-[#5c6475] dark:text-[#94a3b8]">
                      {action.category}
                    </div>
                  </div>
                  {action.shortcut && (
                    <kbd className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[#f4f5f7] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] text-[#5c6475] dark:text-[#94a3b8] whitespace-nowrap shrink-0">
                      {action.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
