import type { CitationItem, CitationStyle } from '../types/editor';

export function formatInTextCitation(item: CitationItem, style: CitationStyle): string {
  const authorShort = item.authors.split(',')[0]?.trim().split(/\s+/).pop() || item.authors;
  if (style === 'MLA') {
    return `(${authorShort})`;
  }
  if (style === 'Chicago') {
    return `(${authorShort} ${item.year})`;
  }
  // APA
  return `(${authorShort}, ${item.year})`;
}

export function formatBibliographyEntry(item: CitationItem, style: CitationStyle): string {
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
  // APA 7
  return `${authors} (${year}). ${title}. ${source}.${url ? ` ${url}` : ''}`;
}

export function buildBibliographyContent(citations: CitationItem[], style: CitationStyle) {
  const sorted = [...citations].sort((a, b) => a.authors.localeCompare(b.authors));
  return [
    {
      type: 'heading',
      attrs: { level: 2, textAlign: 'left' },
      content: [{ type: 'text', text: style === 'MLA' ? 'Works Cited' : 'References' }],
    },
    ...sorted.map((item) => ({
      type: 'paragraph',
      attrs: { textAlign: 'left' },
      content: [{ type: 'text', text: formatBibliographyEntry(item, style) }],
    })),
  ];
}
