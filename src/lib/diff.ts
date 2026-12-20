/**
 * Word-level LCS diff utility for Version History inline diffs
 * and side-by-side Document Comparison.
 */

export interface DiffToken {
  type: 'equal' | 'insert' | 'delete';
  value: string;
}

function tokenize(text: string): string[] {
  return text.split(/(\s+)/).filter((t) => t.length > 0);
}

export function computeWordDiff(oldText: string, newText: string): DiffToken[] {
  const a = tokenize(oldText);
  const b = tokenize(newText);

  // Guard huge docs by falling back to line-level diff if token count is very large
  if (a.length * b.length > 450_000) {
    return computeLineDiff(oldText, newText);
  }

  const m = a.length;
  const n = b.length;
  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const raw: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      raw.push({ type: 'equal', value: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      raw.push({ type: 'delete', value: a[i] });
      i++;
    } else {
      raw.push({ type: 'insert', value: b[j] });
      j++;
    }
  }
  while (i < m) raw.push({ type: 'delete', value: a[i++] });
  while (j < n) raw.push({ type: 'insert', value: b[j++] });

  return mergeAdjacentTokens(raw);
}

function computeLineDiff(oldText: string, newText: string): DiffToken[] {
  const a = oldText.split('\n');
  const b = newText.split('\n');
  const tokens: DiffToken[] = [];
  const max = Math.max(a.length, b.length);
  for (let idx = 0; idx < max; idx++) {
    const left = a[idx];
    const right = b[idx];
    if (left === right && left !== undefined) {
      tokens.push({ type: 'equal', value: `${left}\n` });
    } else {
      if (left !== undefined) tokens.push({ type: 'delete', value: `${left}\n` });
      if (right !== undefined) tokens.push({ type: 'insert', value: `${right}\n` });
    }
  }
  return mergeAdjacentTokens(tokens);
}

function mergeAdjacentTokens(tokens: DiffToken[]): DiffToken[] {
  const merged: DiffToken[] = [];
  for (const tok of tokens) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === tok.type) {
      prev.value += tok.value;
    } else {
      merged.push({ ...tok });
    }
  }
  return merged;
}

export function extractPlainTextFromJson(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as { type?: string; text?: string; content?: unknown[] };
  if (n.type === 'text' && typeof n.text === 'string') return n.text;
  if (!Array.isArray(n.content)) return '';
  const blockTypes = new Set([
    'paragraph',
    'heading',
    'blockquote',
    'listItem',
    'taskItem',
    'tableRow',
    'codeBlock',
    'callout',
  ]);
  return n.content
    .map((child) => {
      const text = extractPlainTextFromJson(child);
      const childType = (child as { type?: string })?.type;
      return childType && blockTypes.has(childType) ? `${text}\n` : text;
    })
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function countDiffChanges(tokens: DiffToken[]): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const t of tokens) {
    const words = t.value.trim().split(/\s+/).filter(Boolean).length;
    if (t.type === 'insert') added += words;
    if (t.type === 'delete') removed += words;
  }
  return { added, removed };
}
