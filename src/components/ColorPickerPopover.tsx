import { useState } from 'react';
import { Check, Eraser } from 'lucide-react';
import { AnchoredPopover } from './Dropdown';

interface ColorPickerPopoverProps {
  title: string;
  activeColor: string | null;
  swatches: string[];
  onSelect: (color: string | null) => void;
  variant: 'text' | 'highlight';
}

export function ColorPickerPopover({
  title,
  activeColor,
  swatches,
  onSelect,
  variant,
}: ColorPickerPopoverProps) {
  const [customHex, setCustomHex] = useState(activeColor || (variant === 'text' ? '#1d4ed8' : '#fef08a'));
  const indicatorColor = activeColor || (variant === 'text' ? '#141821' : 'transparent');

  const handleApplyHex = (close: () => void) => {
    const cleaned = customHex.trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cleaned)) {
      onSelect(cleaned);
      close();
    }
  };

  return (
    <AnchoredPopover
      title={title}
      triggerAriaLabel={title}
      panelWidth={232}
      triggerClassName="h-8 px-1.5 rounded-md text-[#141821] dark:text-[#e8ecf4] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
      showChevron
      trigger={
        <span className="flex flex-col items-center justify-center leading-none">
          {variant === 'text' ? (
            <span className="text-[13px] font-semibold tracking-tight leading-none mb-[2px]">A</span>
          ) : (
            <span
              className="text-[11px] font-semibold px-1 rounded-[2px] leading-[1.2] mb-[2px]"
              style={{
                backgroundColor: activeColor || '#fef08a',
                color: '#141821',
              }}
            >
              ab
            </span>
          )}
          <span
            className="w-4 h-[3px] rounded-full border border-black/10 dark:border-white/20"
            style={{ backgroundColor: indicatorColor }}
          />
        </span>
      }
    >
      {(close) => (
        <div className="p-1.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#5c6475] dark:text-[#94a3b8]">{title}</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onSelect(null);
                close();
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-[#5c6475] dark:text-[#94a3b8] hover:text-[#141821] dark:hover:text-[#e8ecf4] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] transition-colors"
            >
              <Eraser className="w-3 h-3" />
              {variant === 'text' ? 'Default' : 'None'}
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {swatches.map((hex) => {
              const isSelected = activeColor?.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  title={hex}
                  aria-label={`${title} ${hex}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onSelect(hex);
                    setCustomHex(hex);
                    close();
                  }}
                  style={{ backgroundColor: hex }}
                  className="h-7 w-full rounded-md border border-black/10 flex items-center justify-center transition-transform hover:scale-105"
                >
                  {isSelected && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        hex === '#FFFFFF' || hex.startsWith('#F') || hex.startsWith('#E') || hex.startsWith('#C') || hex.startsWith('#B') || hex.startsWith('#9') || hex.startsWith('#D')
                          ? 'text-[#141821]'
                          : 'text-white'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 pt-1 border-t border-[#e2e5eb] dark:border-[#262d3b]">
            <input
              type="color"
              aria-label="Custom color picker"
              value={/^#[0-9a-fA-F]{6}$/.test(customHex) ? customHex : '#1d4ed8'}
              onChange={(e) => {
                setCustomHex(e.target.value);
                onSelect(e.target.value);
              }}
              className="w-7 h-7 p-0 border border-[#e2e5eb] dark:border-[#262d3b] rounded cursor-pointer bg-transparent shrink-0"
            />
            <input
              type="text"
              value={customHex}
              onChange={(e) => setCustomHex(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleApplyHex(close);
              }}
              placeholder="#1D4ED8"
              className="flex-1 min-w-0 h-7 px-2 text-[12px] font-mono tabular-nums border border-[#e2e5eb] dark:border-[#262d3b] rounded bg-white dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]"
            />
            <button
              type="button"
              onClick={() => handleApplyHex(close)}
              className="h-7 px-2.5 text-[11px] font-medium rounded bg-[#141821] dark:bg-[#1d4ed8] text-white hover:bg-[#2a3140] dark:hover:bg-[#1e40af] transition-colors shrink-0"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </AnchoredPopover>
  );
}
