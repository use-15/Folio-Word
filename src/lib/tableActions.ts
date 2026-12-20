import type { Editor } from '@tiptap/react';
import { CellSelection, selectedRect } from '@tiptap/pm/tables';

export interface TableChartSeries {
  title: string;
  labels: string[];
  values: number[];
}

function getActiveTableInfo(editor: Editor) {
  const { state } = editor;
  try {
    const rect = selectedRect(state);
    return rect;
  } catch {
    return null;
  }
}

export function sortTableByActiveColumn(
  editor: Editor,
  direction: 'asc' | 'desc',
  numeric = false,
): boolean {
  const rect = getActiveTableInfo(editor);
  if (!rect) return false;
  const { table, tableStart, map, left } = rect;
  if (table.childCount < 2) return false;

  const colIndex = Math.min(left, map.width - 1);
  const firstRow = table.child(0);
  const hasHeader =
    firstRow.childCount > 0 && firstRow.child(0).type.name === 'tableHeader';
  const startRow = hasHeader ? 1 : 0;
  if (table.childCount - startRow < 2) return false;

  const headerRows = hasHeader ? [table.child(0)] : [];
  const dataRows = [];
  for (let r = startRow; r < table.childCount; r++) {
    dataRows.push(table.child(r));
  }

  dataRows.sort((a, b) => {
    const cellA = colIndex < a.childCount ? a.child(colIndex).textContent.trim() : '';
    const cellB = colIndex < b.childCount ? b.child(colIndex).textContent.trim() : '';
    let cmp = 0;
    if (numeric) {
      const nA = parseFloat(cellA.replace(/[^0-9.-]/g, ''));
      const nB = parseFloat(cellB.replace(/[^0-9.-]/g, ''));
      if (!Number.isNaN(nA) && !Number.isNaN(nB)) {
        cmp = nA - nB;
      } else {
        cmp = cellA.localeCompare(cellB);
      }
    } else {
      cmp = cellA.localeCompare(cellB, undefined, { numeric: true });
    }
    return direction === 'asc' ? cmp : -cmp;
  });

  const rebuiltTable = table.type.create(table.attrs, [...headerRows, ...dataRows]);
  const tr = editor.state.tr.replaceWith(
    tableStart - 1,
    tableStart - 1 + table.nodeSize,
    rebuiltTable,
  );
  editor.view.dispatch(tr);
  return true;
}

export function distributeColumnsEvenly(editor: Editor): boolean {
  const rect = getActiveTableInfo(editor);
  if (!rect) return false;
  const { table, tableStart, map } = rect;
  const evenPercent = Math.floor(100 / Math.max(1, map.width));
  const tr = editor.state.tr;

  const visited = new Set<number>();
  for (let i = 0; i < map.map.length; i++) {
    const pos = tableStart + map.map[i];
    if (visited.has(pos)) continue;
    visited.add(pos);
    const node = tr.doc.nodeAt(pos);
    if (!node) continue;
    const span = (node.attrs.colspan as number) || 1;
    tr.setNodeMarkup(pos, undefined, {
      ...node.attrs,
      colwidth: Array.from({ length: span }, () => null),
      width: `${evenPercent * span}%`,
    });
  }
  editor.view.dispatch(tr);
  return true;
}

export function applyBandedRows(editor: Editor, tintHex = '#f8f9fb'): boolean {
  const rect = getActiveTableInfo(editor);
  if (!rect) return false;
  const { table, tableStart, map } = rect;
  const tr = editor.state.tr;
  const visited = new Set<number>();

  for (let r = 0; r < map.height; r++) {
    for (let c = 0; c < map.width; c++) {
      const cellOffset = map.map[r * map.width + c];
      const pos = tableStart + cellOffset;
      if (visited.has(pos)) continue;
      visited.add(pos);
      const node = tr.doc.nodeAt(pos);
      if (!node || node.type.name === 'tableHeader') continue;
      const bg = r % 2 === 1 ? tintHex : '#ffffff';
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, backgroundColor: bg });
    }
  }
  editor.view.dispatch(tr);
  return true;
}

export function applyTableBorders(
  editor: Editor,
  borderStyle: 'solid' | 'dashed' | 'dotted' | 'none',
  borderColor = '#d5dae3',
): boolean {
  const rect = getActiveTableInfo(editor);
  if (!rect) return false;
  const { tableStart, map } = rect;
  const tr = editor.state.tr;
  const visited = new Set<number>();

  for (const offset of map.map) {
    const pos = tableStart + offset;
    if (visited.has(pos)) continue;
    visited.add(pos);
    const node = tr.doc.nodeAt(pos);
    if (!node) continue;
    tr.setNodeMarkup(pos, undefined, {
      ...node.attrs,
      borderStyle,
      borderColor,
    });
  }
  editor.view.dispatch(tr);
  return true;
}

export function setCellVerticalAlign(
  editor: Editor,
  verticalAlign: 'top' | 'middle' | 'bottom',
): boolean {
  const { selection } = editor.state;
  const tr = editor.state.tr;
  if (selection instanceof CellSelection) {
    selection.forEachCell((node, pos) => {
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, verticalAlign });
    });
    editor.view.dispatch(tr);
    return true;
  }
  return (
    editor.commands.updateAttributes('tableCell', { verticalAlign }) ||
    editor.commands.updateAttributes('tableHeader', { verticalAlign })
  );
}

export function extractChartFromActiveTable(editor: Editor): TableChartSeries | null {
  const rect = getActiveTableInfo(editor);
  if (!rect) return null;
  const { table } = rect;
  if (table.childCount < 2) return null;

  const firstRow = table.child(0);
  const title =
    firstRow.childCount >= 2 ? firstRow.child(1).textContent.trim() || 'Table Data' : 'Table Data';
  const startRow = firstRow.child(0).type.name === 'tableHeader' ? 1 : 0;

  const labels: string[] = [];
  const values: number[] = [];

  for (let r = startRow; r < table.childCount; r++) {
    const row = table.child(r);
    if (row.childCount < 2) continue;
    const label = row.child(0).textContent.trim() || `Row ${r}`;
    const rawVal = row.child(1).textContent.trim().replace(/[^0-9.-]/g, '');
    const num = parseFloat(rawVal);
    if (!Number.isNaN(num)) {
      labels.push(label);
      values.push(num);
    }
  }

  if (labels.length === 0) return null;
  return { title, labels, values };
}
