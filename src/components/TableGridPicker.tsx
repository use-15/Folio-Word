import { useState } from 'react';
import { Table } from 'lucide-react';
import { AnchoredPopover } from './Dropdown';

interface TableGridPickerProps {
  onInsert: (rows: number, cols: number, withHeaderRow: boolean) => void;
}

const MAX_ROWS = 6;
const MAX_COLS = 8;

export function TableGridPicker({ onInsert }: TableGridPickerProps) {
  const [hover, setHover] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const [customRows, setCustomRows] = useState('3');
  const [customCols, setCustomCols] = useState('3');
  const [withHeader, setWithHeader] = useState(true);

  return (
    <AnchoredPopover
      title="Insert table"
      panelWidth={236}
      triggerClassName="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#374151] hover:bg-[#f0f2f5] hover:text-[#141821]"
      showChevron
      trigger={
        <span className="inline-flex items-center gap-1.5">
          <Table className="w-3.5 h-3.5" />
          <span>Table</span>
        </span>
      }
    >
      {(close) => (
        <div className="p-1.5 space-y-2.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium text-[#141821]">Insert table</span>
            <span className="font-mono tabular-nums text-[#5c6475]">
              {hover.r} × {hover.c}
            </span>
          </div>

          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${MAX_COLS}, minmax(0, 1fr))` }}
            onMouseLeave={() => setHover({ r: 3, c: 3 })}
          >
            {Array.from({ length: MAX_ROWS }).map((_, rIdx) =>
              Array.from({ length: MAX_COLS }).map((__, cIdx) => {
                const r = rIdx + 1;
                const c = cIdx + 1;
                const active = r <= hover.r && c <= hover.c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`Insert ${r} by ${c} table`}
                    onMouseEnter={() => setHover({ r, c })}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onInsert(r, c, withHeader);
                      close();
                    }}
                    className={`h-5 w-full rounded-[3px] border transition-colors ${
                      active
                        ? 'bg-[#eff4ff] border-[#1d4ed8]'
                        : 'bg-white border-[#d5dae3] hover:border-[#94a3b8]'
                    }`}
                  />
                );
              }),
            )}
          </div>

          <label className="flex items-center gap-2 text-[12px] text-[#374151] cursor-pointer">
            <input
              type="checkbox"
              checked={withHeader}
              onChange={(e) => setWithHeader(e.target.checked)}
              className="accent-[#1d4ed8]"
            />
            Include header row
          </label>

          <div className="pt-2 border-t border-[#e2e5eb] flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={20}
              value={customRows}
              onChange={(e) => setCustomRows(e.target.value)}
              aria-label="Rows"
              className="w-12 h-7 px-1.5 text-[12px] font-mono tabular-nums text-center border border-[#e2e5eb] rounded"
            />
            <span className="text-[11px] text-[#5c6475]">×</span>
            <input
              type="number"
              min={1}
              max={12}
              value={customCols}
              onChange={(e) => setCustomCols(e.target.value)}
              aria-label="Columns"
              className="w-12 h-7 px-1.5 text-[12px] font-mono tabular-nums text-center border border-[#e2e5eb] rounded"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const r = Math.max(1, Math.min(20, parseInt(customRows, 10) || 3));
                const c = Math.max(1, Math.min(12, parseInt(customCols, 10) || 3));
                onInsert(r, c, withHeader);
                close();
              }}
              className="flex-1 h-7 px-2 text-[11.5px] font-medium rounded bg-[#141821] text-white hover:bg-[#2a3140] transition-colors"
            >
              Insert
            </button>
          </div>
        </div>
      )}
    </AnchoredPopover>
  );
}
