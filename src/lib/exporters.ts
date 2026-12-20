import type { JSONContent } from '@tiptap/react';
import DOMPurify from 'dompurify';
import mammoth from 'mammoth';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
  convertInchesToTwip,
} from 'docx';
import { marked } from 'marked';
import type { FolioDocument } from '../types/editor';

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeFilename(title: string, ext: string): string {
  const base = (title || 'Untitled Document')
    .replace(/[^a-zA-Z0-9 _-]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
  return `${base || 'document'}.${ext}`;
}

function normalizeHex(input?: string): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.slice(1).toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const rgb = trimmed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgb) {
    return [rgb[1], rgb[2], rgb[3]]
      .map((n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
  return undefined;
}

function mapAlign(align?: string): (typeof AlignmentType)[keyof typeof AlignmentType] {
  switch (align) {
    case 'center':
      return AlignmentType.CENTER;
    case 'right':
      return AlignmentType.RIGHT;
    case 'justify':
      return AlignmentType.JUSTIFIED;
    default:
      return AlignmentType.LEFT;
  }
}

function base64DataUriToBytes(dataUri: string): { bytes: Uint8Array; type: 'png' | 'jpg' | 'gif' } | null {
  try {
    const match = dataUri.match(/^data:image\/(png|jpe?g|gif|webp);base64,(.+)$/i);
    if (!match) return null;
    const rawExt = match[1].toLowerCase();
    const type: 'png' | 'jpg' | 'gif' =
      rawExt === 'gif' ? 'gif' : rawExt === 'png' || rawExt === 'webp' ? 'png' : 'jpg';
    const binary = window.atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { bytes, type };
  } catch {
    return null;
  }
}

function buildTextRuns(nodes?: JSONContent[]): (TextRun | ExternalHyperlink)[] {
  if (!nodes || nodes.length === 0) return [new TextRun({ text: '' })];
  const runs: (TextRun | ExternalHyperlink)[] = [];

  for (const node of nodes) {
    if (node.type === 'hardBreak') {
      runs.push(new TextRun({ break: 1 }));
      continue;
    }
    if (node.type !== 'text') continue;

    const marks = node.marks || [];
    let bold = false;
    let italics = false;
    let strike = false;
    let subScript = false;
    let superScript = false;
    let underline: { type: (typeof UnderlineType)[keyof typeof UnderlineType] } | undefined;
    let color: string | undefined;
    let font: string | undefined;
    let size: number | undefined;
    let shading: { type: (typeof ShadingType)[keyof typeof ShadingType]; fill: string } | undefined;
    let linkHref: string | undefined;

    for (const mark of marks) {
      if (mark.type === 'bold') bold = true;
      if (mark.type === 'italic') italics = true;
      if (mark.type === 'strike') strike = true;
      if (mark.type === 'subscript') subScript = true;
      if (mark.type === 'superscript') superScript = true;
      if (mark.type === 'underline') underline = { type: UnderlineType.SINGLE };
      if (mark.type === 'code') {
        font = 'Courier New';
        shading = { type: ShadingType.CLEAR, fill: 'F1F3F6' };
      }
      if (mark.type === 'highlight' && mark.attrs?.color) {
        const hex = normalizeHex(String(mark.attrs.color));
        if (hex) shading = { type: ShadingType.CLEAR, fill: hex };
      }
      if (mark.type === 'textStyle') {
        if (mark.attrs?.color) color = normalizeHex(String(mark.attrs.color));
        if (mark.attrs?.fontFamily) {
          font = String(mark.attrs.fontFamily).replace(/['"]/g, '').split(',')[0].trim();
        }
        if (mark.attrs?.fontSize) {
          const pt = parseFloat(String(mark.attrs.fontSize));
          if (!Number.isNaN(pt) && pt > 0) size = Math.round(pt * 2);
        }
      }
      if (mark.type === 'link' && mark.attrs?.href) {
        linkHref = String(mark.attrs.href);
      }
    }

    const run = new TextRun({
      text: node.text || '',
      bold,
      italics,
      strike,
      subScript,
      superScript,
      underline,
      color: linkHref ? '1D4ED8' : color,
      font,
      size,
      shading,
    });

    if (linkHref) {
      runs.push(
        new ExternalHyperlink({
          link: linkHref,
          children: [run],
        }),
      );
    } else {
      runs.push(run);
    }
  }

  return runs;
}

function collectListItems(
  listNode: JSONContent,
  kind: 'bullet' | 'ordered',
  level: number,
): Paragraph[] {
  const out: Paragraph[] = [];
  for (const item of listNode.content || []) {
    for (const inner of item.content || []) {
      if (inner.type === 'paragraph') {
        out.push(
          new Paragraph({
            numbering: {
              reference: kind === 'bullet' ? 'folio-bullets' : 'folio-ordered',
              level: Math.min(3, level),
            },
            spacing: { after: 60 },
            children: buildTextRuns(inner.content),
          }),
        );
      } else if (inner.type === 'bulletList') {
        out.push(...collectListItems(inner, 'bullet', level + 1));
      } else if (inner.type === 'orderedList') {
        out.push(...collectListItems(inner, 'ordered', level + 1));
      }
    }
  }
  return out;
}

function buildDocxChildren(nodes: JSONContent[] = []): (Paragraph | Table)[] {
  const children: (Paragraph | Table)[] = [];

  for (const node of nodes) {
    switch (node.type) {
      case 'paragraph': {
        children.push(
          new Paragraph({
            alignment: mapAlign(node.attrs?.textAlign),
            spacing: { after: 120 },
            children: buildTextRuns(node.content),
          }),
        );
        break;
      }
      case 'heading': {
        const levelNum = (node.attrs?.level as number) || 1;
        const levelMap: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
          1: HeadingLevel.HEADING_1,
          2: HeadingLevel.HEADING_2,
          3: HeadingLevel.HEADING_3,
          4: HeadingLevel.HEADING_4,
        };
        children.push(
          new Paragraph({
            heading: levelMap[levelNum] || HeadingLevel.HEADING_1,
            alignment: mapAlign(node.attrs?.textAlign),
            spacing: { before: 200, after: 100 },
            keepNext: true,
            children: buildTextRuns(node.content),
          }),
        );
        break;
      }
      case 'bulletList': {
        children.push(...collectListItems(node, 'bullet', 0));
        break;
      }
      case 'orderedList': {
        children.push(...collectListItems(node, 'ordered', 0));
        break;
      }
      case 'taskList': {
        for (const item of node.content || []) {
          const checked = Boolean(item.attrs?.checked);
          for (const inner of item.content || []) {
            if (inner.type === 'paragraph') {
              children.push(
                new Paragraph({
                  indent: { left: convertInchesToTwip(0.25) },
                  spacing: { after: 60 },
                  children: [
                    new TextRun({ text: checked ? '☑ ' : '☐ ' }),
                    ...buildTextRuns(inner.content),
                  ],
                }),
              );
            }
          }
        }
        break;
      }
      case 'blockquote':
      case 'callout': {
        for (const inner of node.content || []) {
          if (inner.type === 'paragraph') {
            children.push(
              new Paragraph({
                indent: { left: convertInchesToTwip(0.35), right: convertInchesToTwip(0.2) },
                spacing: { before: 80, after: 80 },
                shading: {
                  type: ShadingType.CLEAR,
                  fill: node.type === 'callout' ? 'EFF4FF' : 'F8F9FB',
                },
                children: buildTextRuns(inner.content),
              }),
            );
          } else {
            children.push(...buildDocxChildren([inner]));
          }
        }
        break;
      }
      case 'codeBlock': {
        const text = (node.content || []).map((c) => c.text || '').join('');
        children.push(
          new Paragraph({
            spacing: { before: 100, after: 100 },
            shading: { type: ShadingType.CLEAR, fill: 'F4F5F7' },
            children: [new TextRun({ text, font: 'Courier New', size: 19 })],
          }),
        );
        break;
      }
      case 'horizontalRule': {
        children.push(
          new Paragraph({
            border: {
              bottom: { color: 'D5DAE3', space: 4, style: BorderStyle.SINGLE, size: 6 },
            },
            spacing: { before: 120, after: 120 },
            children: [new TextRun({ text: '' })],
          }),
        );
        break;
      }
      case 'pageBreak': {
        children.push(new Paragraph({ children: [new PageBreak()] }));
        break;
      }
      case 'table': {
        const rows: TableRow[] = [];
        for (let rIdx = 0; rIdx < (node.content || []).length; rIdx++) {
          const rNode = (node.content || [])[rIdx];
          const isHeaderRow =
            rIdx === 0 && (rNode.content || []).some((c) => c.type === 'tableHeader');
          const cells: TableCell[] = [];
          for (const cNode of rNode.content || []) {
            const bgHex =
              normalizeHex(cNode.attrs?.backgroundColor) ||
              (cNode.type === 'tableHeader' ? 'F4F5F7' : undefined);
            const columnSpan =
              typeof cNode.attrs?.colspan === 'number' && cNode.attrs.colspan > 1
                ? cNode.attrs.colspan
                : undefined;
            const rowSpan =
              typeof cNode.attrs?.rowspan === 'number' && cNode.attrs.rowspan > 1
                ? cNode.attrs.rowspan
                : undefined;

            cells.push(
              new TableCell({
                columnSpan,
                rowSpan,
                shading: bgHex ? { type: ShadingType.CLEAR, fill: bgHex } : undefined,
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: buildDocxChildren(cNode.content || [{ type: 'paragraph' }]) as Paragraph[],
              }),
            );
          }
          if (cells.length > 0) {
            rows.push(new TableRow({ tableHeader: isHeaderRow, children: cells }));
          }
        }
        if (rows.length > 0) {
          children.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows,
            }),
          );
          children.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: '' })] }));
        }
        break;
      }
      case 'image': {
        const src = String(node.attrs?.src || '');
        const alt = String(node.attrs?.alt || 'Embedded image');
        const parsed = src.startsWith('data:') ? base64DataUriToBytes(src) : null;
        if (parsed) {
          const widthPct = parseInt(String(node.attrs?.width || '75%'), 10) || 75;
          const targetW = Math.round(520 * (widthPct / 100));
          const targetH = Math.round(targetW * 0.62);
          children.push(
            new Paragraph({
              alignment: mapAlign(node.attrs?.align),
              spacing: { before: 120, after: 120 },
              children: [
                new ImageRun({
                  type: parsed.type,
                  data: parsed.bytes,
                  transformation: { width: targetW, height: targetH },
                }),
              ],
            }),
          );
        } else {
          children.push(
            new Paragraph({
              alignment: mapAlign(node.attrs?.align),
              children: [new TextRun({ text: `[Image: ${alt}]`, italics: true, color: '5C6475' })],
            }),
          );
        }
        break;
      }
    }
  }

  return children.length > 0 ? children : [new Paragraph({ children: [new TextRun({ text: '' })] })];
}

export async function exportToDocx(doc: FolioDocument): Promise<void> {
  const { pageSetup, headerFooter } = doc;
  const isLandscape = pageSetup.orientation === 'landscape';
  const widthIn = isLandscape ? pageSetup.heightIn : pageSetup.widthIn;
  const heightIn = isLandscape ? pageSetup.widthIn : pageSetup.heightIn;

  const headerParagraph =
    headerFooter.enabled && headerFooter.headerText.trim()
      ? new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({ text: headerFooter.headerText, size: 18, color: '5C6475' })],
            }),
          ],
        })
      : undefined;

  const footerChildren: TextRun[] = [];
  if (headerFooter.enabled && headerFooter.footerText.trim()) {
    footerChildren.push(new TextRun({ text: `${headerFooter.footerText}  `, size: 18, color: '5C6475' }));
  }
  if (headerFooter.enabled && headerFooter.showPageNumbers) {
    footerChildren.push(new TextRun({ text: 'Page ', size: 18, color: '5C6475' }));
    footerChildren.push(new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '5C6475' }));
    if (headerFooter.pageNumberFormat === 'pageOfTotal') {
      footerChildren.push(new TextRun({ text: ' of ', size: 18, color: '5C6475' }));
      footerChildren.push(new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: '5C6475' }));
    }
  }

  const footerParagraph =
    footerChildren.length > 0
      ? new Footer({
          children: [
            new Paragraph({
              alignment: mapAlign(headerFooter.pageNumberPosition),
              children: footerChildren,
            }),
          ],
        })
      : undefined;

  const docxDocument = new Document({
    creator: doc.metadata.author || 'Folio',
    title: doc.title,
    numbering: {
      config: [
        {
          reference: 'folio-bullets',
          levels: [
            { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
            { level: 1, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1260, hanging: 360 } } } },
            { level: 2, format: LevelFormat.BULLET, text: '▪', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1800, hanging: 360 } } } },
            { level: 3, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 2340, hanging: 360 } } } },
          ],
        },
        {
          reference: 'folio-ordered',
          levels: [
            { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
            { level: 1, format: LevelFormat.LOWER_LETTER, text: '%2.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1260, hanging: 360 } } } },
            { level: 2, format: LevelFormat.LOWER_ROMAN, text: '%3.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1800, hanging: 360 } } } },
            { level: 3, format: LevelFormat.DECIMAL, text: '%4.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 2340, hanging: 360 } } } },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          titlePage: headerFooter.enabled && headerFooter.differentFirstPage,
          page: {
            size: {
              width: convertInchesToTwip(widthIn),
              height: convertInchesToTwip(heightIn),
              orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: {
              top: convertInchesToTwip(pageSetup.marginsIn.top),
              right: convertInchesToTwip(pageSetup.marginsIn.right),
              bottom: convertInchesToTwip(pageSetup.marginsIn.bottom),
              left: convertInchesToTwip(pageSetup.marginsIn.left),
            },
          },
        },
        headers: headerParagraph ? { default: headerParagraph } : undefined,
        footers: footerParagraph ? { default: footerParagraph } : undefined,
        children: buildDocxChildren(doc.content.content || []),
      },
    ],
  });

  const blob = await Packer.toBlob(docxDocument);
  downloadBlob(blob, safeFilename(doc.title, 'docx'));
}

export function exportToHtml(doc: FolioDocument, bodyHtml: string): void {
  const cleanBody = DOMPurify.sanitize(bodyHtml);
  const { pageSetup, headerFooter } = doc;
  const headerBlock =
    headerFooter.enabled && headerFooter.headerText
      ? `<header style="font-size:12px;color:#5c6475;margin-bottom:24px;border-bottom:1px solid #e2e5eb;padding-bottom:8px;">${escapeHtml(headerFooter.headerText)}</header>`
      : '';
  const footerBlock =
    headerFooter.enabled && headerFooter.footerText
      ? `<footer style="font-size:12px;color:#5c6475;margin-top:32px;border-top:1px solid #e2e5eb;padding-top:8px;">${escapeHtml(headerFooter.footerText)}</footer>`
      : '';

  const html = `<!doctype html>
<html lang="${doc.metadata.language || 'en-US'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(doc.title)}</title>
  <style>
    body { margin: 0; padding: 32px 16px; background: #f4f5f7; color: #141821; font-family: ${pageSetup.fontFamily || '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'}; line-height: 1.55; }
    main { max-width: ${pageSetup.widthIn}in; margin: 0 auto; background: ${pageSetup.backgroundColor}; padding: ${pageSetup.marginsIn.top}in ${pageSetup.marginsIn.right}in ${pageSetup.marginsIn.bottom}in ${pageSetup.marginsIn.left}in; box-shadow: 0 2px 12px rgba(20,24,33,0.06); }
    h1 { font-size: 26pt; margin: 0.4em 0; }
    h2 { font-size: 18pt; margin: 0.8em 0 0.3em; }
    h3 { font-size: 14pt; margin: 0.7em 0 0.25em; }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; }
    th, td { border: 1px solid #cbd2dc; padding: 8px 10px; text-align: left; }
    th { background: #f4f5f7; font-weight: 600; }
    blockquote, .folio-callout { background: #f8f9fb; border: 1px solid #e2e5eb; border-radius: 6px; padding: 12px 16px; margin: 1em 0; }
    .folio-callout { background: #eff4ff; border-color: #bfdbfe; }
    .folio-page-break { page-break-after: always; border-top: 1px dashed #cbd2dc; margin: 24px 0; }
    .folio-page-break-label { display: none; }
    pre { background: #f4f5f7; border: 1px solid #e2e5eb; border-radius: 6px; padding: 12px; overflow-x: auto; }
    @media print { body { background: #fff; padding: 0; } main { box-shadow: none; max-width: none; } }
  </style>
</head>
<body>
  <main>
    ${headerBlock}
    ${cleanBody}
    ${footerBlock}
  </main>
</body>
</html>`;

  downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), safeFilename(doc.title, 'html'));
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeInlineMarkdown(nodes: JSONContent[] = []): string {
  return nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '  \n';
      if (node.type !== 'text') return '';
      let text = node.text || '';
      const marks = node.marks || [];
      for (const mark of marks) {
        if (mark.type === 'code') text = `\`${text}\``;
        if (mark.type === 'bold') text = `**${text}**`;
        if (mark.type === 'italic') text = `*${text}*`;
        if (mark.type === 'strike') text = `~~${text}~~`;
        if (mark.type === 'link' && mark.attrs?.href) text = `[${text}](${mark.attrs.href})`;
      }
      return text;
    })
    .join('');
}

function serializeBlocksMarkdown(nodes: JSONContent[] = []): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'heading': {
          const hashes = '#'.repeat((node.attrs?.level as number) || 1);
          return `${hashes} ${serializeInlineMarkdown(node.content)}`;
        }
        case 'paragraph':
          return serializeInlineMarkdown(node.content);
        case 'bulletList':
          return (node.content || [])
            .map((li) => `- ${serializeBlocksMarkdown(li.content || []).replace(/\n/g, '\n  ')}`)
            .join('\n');
        case 'orderedList':
          return (node.content || [])
            .map((li, i) => `${i + 1}. ${serializeBlocksMarkdown(li.content || []).replace(/\n/g, '\n   ')}`)
            .join('\n');
        case 'taskList':
          return (node.content || [])
            .map((li) => `- [${li.attrs?.checked ? 'x' : ' '}] ${serializeBlocksMarkdown(li.content || [])}`)
            .join('\n');
        case 'blockquote':
        case 'callout':
          return serializeBlocksMarkdown(node.content || [])
            .split('\n')
            .map((line) => `> ${line}`)
            .join('\n');
        case 'codeBlock':
          return `\`\`\`\n${(node.content || []).map((c) => c.text || '').join('')}\n\`\`\``;
        case 'horizontalRule':
          return '---';
        case 'pageBreak':
          return '\n---\n';
        case 'image':
          return `![${node.attrs?.alt || 'image'}](${node.attrs?.src || ''})`;
        case 'table': {
          const rows = node.content || [];
          if (rows.length === 0) return '';
          const mdRows = rows.map((row) =>
            `| ${(row.content || [])
              .map((cell) => serializeBlocksMarkdown(cell.content || []).replace(/\n/g, ' ').trim())
              .join(' | ')} |`,
          );
          if (mdRows.length >= 1) {
            const colCount = (rows[0].content || []).length;
            const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
            mdRows.splice(1, 0, sep);
          }
          return mdRows.join('\n');
        }
        default:
          return '';
      }
    })
    .filter((block) => block !== '')
    .join('\n\n');
}

export function exportToMarkdown(doc: FolioDocument): void {
  const md = serializeBlocksMarkdown(doc.content.content || []);
  downloadBlob(new Blob([md], { type: 'text/markdown;charset=utf-8' }), safeFilename(doc.title, 'md'));
}

export function exportToText(doc: FolioDocument, plainText: string): void {
  downloadBlob(
    new Blob([plainText], { type: 'text/plain;charset=utf-8' }),
    safeFilename(doc.title, 'txt'),
  );
}

export async function importDocumentFile(
  file: File,
): Promise<{ title: string; html: string }> {
  const rawName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  const title = rawName || 'Imported Document';
  const ext = file.name.split('.').pop()?.toLowerCase() || 'txt';

  if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
    return { title, html: DOMPurify.sanitize(result.value || '<p></p>') };
  }

  const text = await file.text();

  if (ext === 'html' || ext === 'htm') {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(text, 'text/html');
    const body = parsed.querySelector('main')?.innerHTML || parsed.body.innerHTML || '';
    return { title, html: DOMPurify.sanitize(body) };
  }

  if (ext === 'md' || ext === 'markdown') {
    const html = await marked.parse(text);
    return { title, html: DOMPurify.sanitize(typeof html === 'string' ? html : '') };
  }

  const escaped = text
    .split(/\r?\n\r?\n+/)
    .map((p) => `<p>${escapeHtml(p).replace(/\r?\n/g, '<br />')}</p>`)
    .join('');
  return { title, html: escaped || '<p></p>' };
}
