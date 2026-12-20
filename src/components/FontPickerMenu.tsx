import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import {
  FONT_CATALOG,
  FONT_CATEGORIES,
  ensureFontLoaded,
  type FontCategory,
} from '../lib/fonts';

interface FontPickerMenuProps {
  activeFontLabel: string;
  recentFonts: string[];
  onSelect: (fontLabel: string, fontValue: string) => void;
  close?: () => void;
  compact?: boolean;
}

export function FontPickerMenu({
  activeFontLabel,
  recentFonts,
  onSelect,
  close,
  compact = false,
}: FontPickerMenuProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | FontCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FONT_CATALOG.filter((f) => {
      if (category !== 'All' && f.category !== category) return false;
      if (!q) return true;
      return f.label.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
    });
  }, [query, category]);

  const recents = useMemo(() => {
    if (query.trim() || category !== 'All') return [];
    return recentFonts
      .map((label) => FONT_CATALOG.find((f) => f.label === label))
      .filter((f): f is NonNullable<typeof f> => Boolean(f))
      .slice(0, 4);
  }, [recentFonts, query, category]);

  return (
    <div className="space-y-2">
      {/* Search box */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 45 fonts…"
          autoFocus={!compact}
          className="w-full h-8 pl-8 pr-2.5 text-[12px] bg-[#f8f9fb] dark:bg-[#0e1117] border border-[#e2e5eb] dark:border-[#262d3b] rounded-md text-[#141821] dark:text-[#e8ecf4] focus:outline-none focus:border-[#1d4ed8]"
        />
      </div>

      {/* Category tabs */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
        {(['All', ...FONT_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setCategory(cat)}
            className={`h-6 px-2 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              category === cat
                ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                : 'text-[#5c6475] dark:text-[#94a3b8] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={`${compact ? 'max-h-72' : 'max-h-64'} overflow-y-auto space-y-0.5 pr-0.5`}>
        {recents.length > 0 && (
          <div className="pb-1.5 mb-1.5 border-b border-[#eef0f4] dark:border-[#262d3b]">
            <div className="px-2 py-0.5 text-[10.5px] font-medium text-[#5c6475] dark:text-[#94a3b8]">
              Recently used
            </div>
            {recents.map((opt) => {
              const isSelected = activeFontLabel === opt.label;
              return (
                <button
                  key={`rec-${opt.label}`}
                  type="button"
                  onMouseEnter={() => ensureFontLoaded(opt.label)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    ensureFontLoaded(opt.label);
                    onSelect(opt.label, opt.value);
                    close?.();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 ${
                    compact ? 'min-h-[42px]' : 'py-1.5'
                  } rounded-md text-left transition-colors ${
                    isSelected
                      ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                      : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
                  }`}
                >
                  <span style={{ fontFamily: opt.value }} className="text-[13.5px] truncate">
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] shrink-0 ml-2">
                    {isSelected ? <Check className="w-3.5 h-3.5 text-[#1d4ed8] dark:text-[#60a5fa]" /> : opt.category}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {filtered.map((opt) => {
          const isSelected = activeFontLabel === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              onMouseEnter={() => ensureFontLoaded(opt.label)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                ensureFontLoaded(opt.label);
                onSelect(opt.label, opt.value);
                close?.();
              }}
              className={`w-full flex items-center justify-between px-2.5 ${
                compact ? 'min-h-[42px]' : 'py-1.5'
              } rounded-md text-left transition-colors ${
                isSelected
                  ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                  : 'text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633]'
              }`}
            >
              <span style={{ fontFamily: opt.value }} className="text-[13.5px] truncate">
                {opt.label}
              </span>
              <span className="text-[11px] text-[#5c6475] dark:text-[#94a3b8] shrink-0 ml-2">
                {isSelected ? <Check className="w-3.5 h-3.5 text-[#1d4ed8] dark:text-[#60a5fa]" /> : opt.category}
              </span>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <p className="text-[12px] text-[#5c6475] dark:text-[#94a3b8] py-4 text-center">
            No matching fonts.
          </p>
        )}
      </div>
    </div>
  );
}
