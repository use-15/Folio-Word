import type { Node as PmNode } from '@tiptap/pm/model';

export interface ProofreadIssue {
  id: string;
  kind: 'repeated-word' | 'double-space' | 'long-sentence' | 'unmatched-bracket' | 'custom-hint';
  severity: 'spelling' | 'style';
  label: string;
  excerpt: string;
  suggestion?: string;
  wordKey: string;
  from?: number;
  to?: number;
}

export function scanDocForIssues(
  doc: PmNode | null,
  plainText: string,
  customDictionary: string[],
  ignoredWords: string[],
): ProofreadIssue[] {
  if (!doc) return scanDocumentIssues(plainText, customDictionary, ignoredWords);
  const issues: ProofreadIssue[] = [];
  const whitelist = new Set(
    [...customDictionary, ...ignoredWords].map((w) => w.trim().toLowerCase()).filter(Boolean),
  );
  let idx = 0;

  doc.descendants((node, pos) => {
    if (!node.isTextblock || issues.length >= 45) return;
    // Map block text characters back to exact document positions (handles inline marks seamlessly)
    let blockText = '';
    const charPositions: number[] = [];
    node.forEach((child, offset) => {
      if (child.isText && child.text) {
        for (let i = 0; i < child.text.length; i++) {
          blockText += child.text[i];
          charPositions.push(pos + 1 + offset + i);
        }
      } else {
        blockText += ' ';
        charPositions.push(pos + 1 + offset);
      }
    });

    const repeatRegex = /\b([A-Za-z]{2,})\s+\1\b/gi;
    let m: RegExpExecArray | null;
    while ((m = repeatRegex.exec(blockText)) !== null && issues.length < 30) {
      const word = m[1];
      if (whitelist.has(word.toLowerCase())) continue;
      const from = charPositions[m.index];
      const to = charPositions[m.index + m[0].length - 1] + 1;
      issues.push({
        id: `rep-${idx++}`,
        kind: 'repeated-word',
        severity: 'spelling',
        label: `Repeated word "${word}"`,
        excerpt: m[0],
        suggestion: word,
        wordKey: word.toLowerCase(),
        from,
        to,
      });
    }

    const spaceRegex = /[^\s]  +[^\s]/g;
    while ((m = spaceRegex.exec(blockText)) !== null && issues.length < 40) {
      const from = charPositions[m.index];
      const to = charPositions[m.index + m[0].length - 1] + 1;
      issues.push({
        id: `sp-${idx++}`,
        kind: 'double-space',
        severity: 'style',
        label: 'Extra spacing',
        excerpt: m[0],
        suggestion: m[0].replace(/  +/g, ' '),
        wordKey: 'double-space',
        from,
        to,
      });
    }

    const sentences = blockText.split(/(?<=[.!?])\s+/);
    for (const s of sentences) {
      const words = s.trim().split(/\s+/).filter(Boolean);
      if (words.length > 38 && issues.length < 45) {
        issues.push({
          id: `long-${idx++}`,
          kind: 'long-sentence',
          severity: 'style',
          label: `Long sentence (${words.length} words)`,
          excerpt: `${words.slice(0, 8).join(' ')}…`,
          wordKey: `long-${words[0]?.toLowerCase() || idx}`,
        });
      }
    }
  });

  const openParens = (plainText.match(/\(/g) || []).length;
  const closeParens = (plainText.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    issues.push({
      id: 'paren-mismatch',
      kind: 'unmatched-bracket',
      severity: 'style',
      label: 'Unmatched parentheses',
      excerpt: `${openParens} opening "(" vs ${closeParens} closing ")"`,
      wordKey: 'unmatched-parens',
    });
  }

  return issues;
}

export function scanDocumentIssues(
  plainText: string,
  customDictionary: string[],
  ignoredWords: string[],
): ProofreadIssue[] {
  const issues: ProofreadIssue[] = [];
  const whitelist = new Set(
    [...customDictionary, ...ignoredWords].map((w) => w.trim().toLowerCase()).filter(Boolean),
  );

  // 1. Repeated consecutive words ("the the")
  const repeatRegex = /\b([A-Za-z]{2,})\s+\1\b/gi;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = repeatRegex.exec(plainText)) !== null && issues.length < 30) {
    const word = match[1];
    if (whitelist.has(word.toLowerCase())) continue;
    issues.push({
      id: `rep-${idx++}`,
      kind: 'repeated-word',
      severity: 'spelling',
      label: `Repeated word "${word}"`,
      excerpt: match[0],
      suggestion: word,
      wordKey: word.toLowerCase(),
    });
  }

  // 2. Double spaces (outside newlines)
  const spaceRegex = /[^\s]  +[^\s]/g;
  while ((match = spaceRegex.exec(plainText)) !== null && issues.length < 40) {
    issues.push({
      id: `sp-${idx++}`,
      kind: 'double-space',
      severity: 'style',
      label: 'Extra spacing',
      excerpt: match[0],
      suggestion: match[0].replace(/  +/g, ' '),
      wordKey: 'double-space',
    });
  }

  // 3. Very long sentences (> 38 words)
  const sentences = plainText.split(/(?<=[.!?])\s+|\n+/);
  for (const s of sentences) {
    const trimmed = s.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length > 38 && issues.length < 50) {
      issues.push({
        id: `long-${idx++}`,
        kind: 'long-sentence',
        severity: 'style',
        label: `Long sentence (${words.length} words)`,
        excerpt: `${words.slice(0, 8).join(' ')}…`,
        wordKey: `long-${words[0]?.toLowerCase() || idx}`,
      });
    }
  }

  // 4. Unmatched parentheses
  const openParens = (plainText.match(/\(/g) || []).length;
  const closeParens = (plainText.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    issues.push({
      id: 'paren-mismatch',
      kind: 'unmatched-bracket',
      severity: 'style',
      label: 'Unmatched parentheses',
      excerpt: `${openParens} opening "(" vs ${closeParens} closing ")"`,
      wordKey: 'unmatched-parens',
    });
  }

  return issues;
}

export function applySmartTypography(text: string): string {
  return text
    .replace(/--/g, '—')
    .replace(/\.\.\./g, '…')
    .replace(/\(c\)/gi, '©')
    .replace(/\(r\)/gi, '®')
    .replace(/\(tm\)/gi, '™')
    .replace(/(^|[\s(\[{—–])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[{—–])'/g, '$1‘')
    .replace(/'/g, '’');
}

export function exportDictionaryFile(words: string[]): void {
  const blob = new Blob([words.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'folio-custom-dictionary.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseDictionaryText(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      // Fallback to newline split
    }
  }
  return trimmed
    .split(/[\r\n,;]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0 && w.length <= 64);
}
