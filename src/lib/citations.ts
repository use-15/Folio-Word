import type { CitationItem, CitationStyle } from '../types/editor';

export function formatInTextCitation(item: CitationItem, style: CitationStyle, index = 1): string {
  const authorShort = item.authors.split(',')[0]?.trim().split(/\s+/).pop() || item.authors;
  if (style === 'MLA') {
    return `(${authorShort})`;
  }
  if (style === 'Chicago') {
    return `(${authorShort} ${item.year})`;
  }
  if (style === 'IEEE') {
    return `[${index}]`;
  }
  if (style === 'Harvard') {
    return `(${authorShort} ${item.year})`;
  }
  // APA 7th
  return `(${authorShort}, ${item.year})`;
}

export function formatBibliographyEntry(item: CitationItem, style: CitationStyle, index = 1): string {
  const authors = item.authors.trim();
  const year = item.year.trim();
  const title = item.title.trim();
  const source = item.source.trim();
  const url = item.url?.trim();

  if (style === 'MLA') {
    return `${authors}. "${title}." ${source}, ${year}.${url ? ` ${url}` : ''}`;
  }
  if (style === 'Chicago') {
    return `${authors}. ${year}. "${title}." ${source}.${url ? ` ${url}.` : ''}`;
  }
  if (style === 'IEEE') {
    return `[${index}] ${authors}, "${title}," ${source}, ${year}.${url ? ` Available: ${url}` : ''}`;
  }
  if (style === 'Harvard') {
    return `${authors} (${year}) '${title}', ${source}.${url ? ` Available at: ${url}` : ''}`;
  }
  // APA 7th
  return `${authors} (${year}). ${title}. ${source}.${url ? ` ${url}` : ''}`;
}

export function buildBibliographyContent(citations: CitationItem[], style: CitationStyle) {
  const sorted =
    style === 'IEEE'
      ? [...citations]
      : [...citations].sort((a, b) => a.authors.localeCompare(b.authors));
  return [
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: style === 'MLA' ? 'Works Cited' : 'References' }],
    },
    ...sorted.map((item, idx) => ({
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [{ type: 'text', text: formatBibliographyEntry(item, style, idx + 1) }],
    })),
  ];
}
