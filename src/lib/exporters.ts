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
import { jsPDF } from 'jspdf';
import { marked } from 'marked';
import type { FolioDocument } from '../types/editor';

export type ShareableFormat = 'docx' | 'pdf' | 'html' | 'md';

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

export function safeFilename(title: string, ext: string): string {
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

async function generateDocxFile(doc: FolioDocument): Promise<File> {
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
  return new File([blob], safeFilename(doc.title, 'docx'), {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export async function buildDocxFile(doc: FolioDocument): Promise<File> {
  return generateDocxFile(doc);
}

export async function exportToDocx(doc: FolioDocument): Promise<void> {
  const file = await generateDocxFile(doc);
  downloadBlob(file, file.name);
}

function collectPlainText(nodes?: JSONContent[]): string {
  if (!nodes || nodes.length === 0) return '';
  return nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '\n';
      if (node.type === 'text') return node.text || '';
      if (node.content) return collectPlainText(node.content);
      return '';
    })
    .join('');
}

function detectParagraphStyle(nodes?: JSONContent[]): 'normal' | 'bold' | 'italic' | 'bolditalic' {
  if (!nodes || nodes.length === 0) return 'normal';
  const textNodes = nodes.filter((n) => n.type === 'text' && (n.text || '').trim().length > 0);
  if (textNodes.length === 0) return 'normal';
  const allBold = textNodes.every((n) => (n.marks || []).some((m) => m.type === 'bold'));
  const allItalic = textNodes.every((n) => (n.marks || []).some((m) => m.type === 'italic'));
  if (allBold && allItalic) return 'bolditalic';
  if (allBold) return 'bold';
  if (allItalic) return 'italic';
  return 'normal';
}

export async function buildPdfFile(doc: FolioDocument): Promise<File> {
  const { pageSetup, headerFooter } = doc;
  const isLandscape = pageSetup.orientation === 'landscape';
  const rawW = Number(pageSetup.widthIn) || 8.5;
  const rawH = Number(pageSetup.heightIn) || 11;
  const pageW = isLandscape ? Math.max(rawW, rawH) : Math.min(rawW, rawH);
  const pageH = isLandscape ? Math.min(rawW, rawH) : Math.max(rawW, rawH);

  const mTop = Math.max(0.25, Number(pageSetup.marginsIn.top) || 1);
  const mRight = Math.max(0.25, Number(pageSetup.marginsIn.right) || 1);
  const mBottom = Math.max(0.25, Number(pageSetup.marginsIn.bottom) || 1);
  const mLeft = Math.max(0.25, Number(pageSetup.marginsIn.left) || 1);
  const contentW = Math.max(1.5, pageW - mLeft - mRight);

  const pdf = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'in',
    format: [pageW, pageH],
    compress: true,
  });

  pdf.setProperties({
    title: doc.title || 'Untitled Document',
    author: doc.metadata.author || 'Aung Naing Su',
    creator: 'Word — Document Processor',
  });

  const bottomLimit = pageH - mBottom;
  let y = mTop;

  const ensureSpace = (neededIn: number) => {
    if (y + neededIn > bottomLimit && y > mTop + 0.01) {
      pdf.addPage([pageW, pageH], isLandscape ? 'landscape' : 'portrait');
      y = mTop;
    }
  };

  const writeWrappedText = (
    text: string,
    opts: {
      font?: 'helvetica' | 'times' | 'courier';
      style?: 'normal' | 'bold' | 'italic' | 'bolditalic';
      sizePt?: number;
      color?: [number, number, number];
      indentIn?: number;
      maxWidthIn?: number;
      lineHeightFactor?: number;
      align?: 'left' | 'center' | 'right' | 'justify';
      spaceAfterIn?: number;
      spaceBeforeIn?: number;
    } = {},
  ) => {
    const {
      font = 'helvetica',
      style = 'normal',
      sizePt = 11,
      color = [37, 37, 37],
      indentIn = 0,
      maxWidthIn = contentW - indentIn,
      lineHeightFactor = 1.4,
      align = 'left',
      spaceAfterIn = 0.08,
      spaceBeforeIn = 0,
    } = opts;

    const lineH = (sizePt / 72) * lineHeightFactor;
    pdf.setFont(font, style);
    pdf.setFontSize(sizePt);
    pdf.setTextColor(color[0], color[1], color[2]);

    const clean = text.replace(/\r/g, '');
    const paragraphs = clean.split('\n');
    if (spaceBeforeIn > 0 && y > mTop + 0.01) {
      y += spaceBeforeIn;
    }

    for (const para of paragraphs) {
      const lines = pdf.splitTextToSize(para || ' ', Math.max(0.5, maxWidthIn)) as string[];
      for (const line of lines) {
        ensureSpace(lineH);
        const x =
          align === 'center'
            ? mLeft + contentW / 2
            : align === 'right'
              ? mLeft + contentW
              : mLeft + indentIn;
        const textAlign: 'left' | 'center' | 'right' =
          align === 'center' || align === 'right' ? align : 'left';
        pdf.text(line, x, y + sizePt / 72, { align: textAlign });
        y += lineH;
      }
    }
    y += spaceAfterIn;
  };

  const renderNodes = (nodes: JSONContent[] = [], indentIn = 0) => {
    for (const node of nodes) {
      switch (node.type) {
        case 'heading': {
          const level = (node.attrs?.level as number) || 1;
          const sizes: Record<number, number> = { 1: 20, 2: 15, 3: 12.5, 4: 11.5 };
          const colors: Record<number, [number, number, number]> = {
            1: [37, 37, 37],
            2: [21, 101, 192],
            3: [139, 0, 0],
            4: [37, 37, 37],
          };
          const sizePt = sizes[level] || 14;
          const text = collectPlainText(node.content);
          ensureSpace((sizePt / 72) * 2.2);
          writeWrappedText(text, {
            style: 'bold',
            sizePt,
            color: colors[level] || [37, 37, 37],
            indentIn,
            align: (node.attrs?.textAlign as 'left' | 'center' | 'right' | 'justify') || 'left',
            spaceBeforeIn: level === 1 ? 0.04 : 0.14,
            spaceAfterIn: 0.07,
            lineHeightFactor: 1.25,
          });
          break;
        }
        case 'paragraph': {
          const text = collectPlainText(node.content);
          if (!text.trim()) {
            y += 0.12;
            break;
          }
          writeWrappedText(text, {
            style: detectParagraphStyle(node.content),
            sizePt: 11,
            indentIn,
            align: (node.attrs?.textAlign as 'left' | 'center' | 'right' | 'justify') || 'left',
            spaceAfterIn: 0.09,
          });
          break;
        }
        case 'bulletList': {
          for (const item of node.content || []) {
            const firstPara = (item.content || []).find((c) => c.type === 'paragraph');
            const text = firstPara ? collectPlainText(firstPara.content) : '';
            writeWrappedText(`•  ${text}`, {
              indentIn: indentIn + 0.18,
              sizePt: 11,
              spaceAfterIn: 0.05,
            });
            const nested = (item.content || []).filter((c) => c.type !== 'paragraph');
            if (nested.length > 0) renderNodes(nested, indentIn + 0.28);
          }
          y += 0.04;
          break;
        }
        case 'orderedList': {
          (node.content || []).forEach((item, idx) => {
            const firstPara = (item.content || []).find((c) => c.type === 'paragraph');
            const text = firstPara ? collectPlainText(firstPara.content) : '';
            writeWrappedText(`${idx + 1}.  ${text}`, {
              indentIn: indentIn + 0.18,
              sizePt: 11,
              spaceAfterIn: 0.05,
            });
            const nested = (item.content || []).filter((c) => c.type !== 'paragraph');
            if (nested.length > 0) renderNodes(nested, indentIn + 0.28);
          });
          y += 0.04;
          break;
        }
        case 'taskList': {
          for (const item of node.content || []) {
            const checked = Boolean(item.attrs?.checked);
            const text = collectPlainText(item.content);
            writeWrappedText(`${checked ? '[x]' : '[ ]'}  ${text}`, {
              indentIn: indentIn + 0.18,
              sizePt: 10.5,
              spaceAfterIn: 0.05,
            });
          }
          y += 0.04;
          break;
        }
        case 'blockquote':
        case 'callout': {
          const text = collectPlainText(node.content).trim();
          if (!text) break;
          const isCallout = node.type === 'callout';
          pdf.setFont('helvetica', isCallout ? 'normal' : 'italic');
          pdf.setFontSize(10.5);
          const innerW = Math.max(0.8, contentW - indentIn - 0.28);
          const lines = pdf.splitTextToSize(text, innerW) as string[];
          const boxH = lines.length * ((10.5 / 72) * 1.4) + 0.18;
          ensureSpace(boxH);
          pdf.setFillColor(isCallout ? 234 : 246, isCallout ? 243 : 247, isCallout ? 252 : 249);
          pdf.rect(mLeft + indentIn, y, contentW - indentIn, boxH, 'F');
          pdf.setFillColor(isCallout ? 21 : 139, isCallout ? 101 : 0, isCallout ? 192 : 0);
          pdf.rect(mLeft + indentIn, y, 0.04, boxH, 'F');
          y += 0.09;
          writeWrappedText(text, {
            style: isCallout ? 'normal' : 'italic',
            sizePt: 10.5,
            color: [37, 37, 37],
            indentIn: indentIn + 0.16,
            maxWidthIn: innerW,
            spaceAfterIn: 0.12,
          });
          break;
        }
        case 'codeBlock': {
          const text = collectPlainText(node.content);
          pdf.setFont('courier', 'normal');
          pdf.setFontSize(9.5);
          const innerW = Math.max(0.8, contentW - indentIn - 0.2);
          const lines = pdf.splitTextToSize(text || ' ', innerW) as string[];
          const boxH = Math.max(0.3, lines.length * ((9.5 / 72) * 1.35) + 0.16);
          ensureSpace(Math.min(boxH, bottomLimit - mTop));
          pdf.setFillColor(244, 245, 247);
          pdf.rect(mLeft + indentIn, y, contentW - indentIn, Math.min(boxH, bottomLimit - y), 'F');
          y += 0.08;
          writeWrappedText(text, {
            font: 'courier',
            sizePt: 9.5,
            color: [37, 37, 37],
            indentIn: indentIn + 0.1,
            maxWidthIn: innerW,
            lineHeightFactor: 1.35,
            spaceAfterIn: 0.14,
          });
          break;
        }
        case 'horizontalRule': {
          ensureSpace(0.2);
          y += 0.08;
          pdf.setDrawColor(217, 221, 227);
          pdf.setLineWidth(0.012);
          pdf.line(mLeft + indentIn, y, mLeft + contentW, y);
          y += 0.14;
          break;
        }
        case 'pageBreak':
        case 'sectionBreak': {
          pdf.addPage([pageW, pageH], isLandscape ? 'landscape' : 'portrait');
          y = mTop;
          break;
        }
        case 'table': {
          const rows = node.content || [];
          if (rows.length === 0) break;
          const colCount = Math.max(
            1,
            ...rows.map((r) => (r.content || []).length),
          );
          const colW = (contentW - indentIn) / colCount;
          const pad = 0.07;

          rows.forEach((row, rIdx) => {
            const cells = row.content || [];
            const isHeader =
              rIdx === 0 && cells.some((c) => c.type === 'tableHeader');
            pdf.setFont('helvetica', isHeader ? 'bold' : 'normal');
            pdf.setFontSize(9.5);
            const cellLines = cells.map((c) =>
              pdf.splitTextToSize(
                collectPlainText(c.content).trim() || ' ',
                Math.max(0.3, colW - pad * 2),
              ) as string[],
            );
            const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
            const rowH = maxLines * ((9.5 / 72) * 1.35) + pad * 2;
            ensureSpace(rowH);

            cells.forEach((_, cIdx) => {
              const cx = mLeft + indentIn + cIdx * colW;
              if (isHeader) {
                pdf.setFillColor(139, 0, 0);
                pdf.rect(cx, y, colW, rowH, 'F');
                pdf.setTextColor(255, 255, 255);
              } else {
                if (rIdx % 2 === 0) {
                  pdf.setFillColor(248, 249, 250);
                  pdf.rect(cx, y, colW, rowH, 'F');
                }
                pdf.setTextColor(37, 37, 37);
              }
              pdf.setDrawColor(217, 221, 227);
              pdf.setLineWidth(0.008);
              pdf.rect(cx, y, colW, rowH, 'S');
              let ty = y + pad + 9.5 / 72;
              for (const line of cellLines[cIdx] || []) {
                pdf.text(line, cx + pad, ty);
                ty += (9.5 / 72) * 1.35;
              }
            });
            y += rowH;
          });
          y += 0.14;
          break;
        }
        case 'image': {
          const src = String(node.attrs?.src || '');
          const match = src.match(/^data:image\/(png|jpe?g|webp);base64,/i);
          if (match) {
            try {
              const fmt = match[1].toLowerCase().startsWith('png') ? 'PNG' : 'JPEG';
              const widthPct = Math.min(100, Math.max(20, parseInt(String(node.attrs?.width || '75%'), 10) || 75));
              const imgW = contentW * (widthPct / 100);
              const imgH = Math.min(imgW * 0.62, Math.max(1.5, bottomLimit - mTop - 0.5));
              ensureSpace(imgH + 0.12);
              const align = String(node.attrs?.align || 'left');
              const ix =
                align === 'center'
                  ? mLeft + (contentW - imgW) / 2
                  : align === 'right'
                    ? mLeft + contentW - imgW
                    : mLeft;
              pdf.addImage(src, fmt, ix, y, imgW, imgH);
              y += imgH + 0.14;
            } catch {
              writeWrappedText(`[Image: ${String(node.attrs?.alt || 'Embedded image')}]`, {
                style: 'italic',
                color: [102, 102, 102],
                sizePt: 9.5,
              });
            }
          } else {
            writeWrappedText(`[Image: ${String(node.attrs?.alt || 'Embedded image')}]`, {
              style: 'italic',
              color: [102, 102, 102],
              sizePt: 9.5,
            });
          }
          break;
        }
      }
    }
  };

  renderNodes(doc.content.content || []);

  // Stamp headers & footers across pages
  const totalPages = pdf.getNumberOfPages();
  if (headerFooter.enabled) {
    for (let p = 1; p <= totalPages; p++) {
      pdf.setPage(p);
      if (headerFooter.differentFirstPage && p === 1) continue;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.setTextColor(102, 102, 102);

      if (headerFooter.headerText.trim()) {
        pdf.text(headerFooter.headerText.trim(), mLeft + contentW, Math.max(0.28, mTop * 0.55), {
          align: 'right',
        });
      }

      const footerParts: string[] = [];
      if (headerFooter.footerText.trim()) footerParts.push(headerFooter.footerText.trim());
      if (headerFooter.showPageNumbers) {
        footerParts.push(
          headerFooter.pageNumberFormat === 'pageOfTotal'
            ? `Page ${p} of ${totalPages}`
            : `Page ${p}`,
        );
      }
      if (footerParts.length > 0) {
        const align =
          headerFooter.pageNumberPosition === 'left'
            ? 'left'
            : headerFooter.pageNumberPosition === 'center'
              ? 'center'
              : 'right';
        const fx =
          align === 'center'
            ? mLeft + contentW / 2
            : align === 'left'
              ? mLeft
              : mLeft + contentW;
        pdf.text(footerParts.join('  ·  '), fx, Math.min(pageH - 0.22, pageH - mBottom * 0.45), {
          align,
        });
      }
    }
  }

  const blob = pdf.output('blob');
  return new File([blob], safeFilename(doc.title, 'pdf'), {
    type: 'application/pdf',
  });
}

export async function exportToPdf(doc: FolioDocument): Promise<void> {
  const file = await buildPdfFile(doc);
  downloadBlob(file, file.name);
}

export function buildHtmlFile(doc: FolioDocument, bodyHtml: string): File {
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

  return new File([html], safeFilename(doc.title, 'html'), {
    type: 'text/html;charset=utf-8',
  });
}

export function exportToHtml(doc: FolioDocument, bodyHtml: string): void {
  const file = buildHtmlFile(doc, bodyHtml);
  downloadBlob(file, file.name);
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

export function buildMarkdownFile(doc: FolioDocument): File {
  const md = serializeBlocksMarkdown(doc.content.content || []);
  return new File([md], safeFilename(doc.title, 'md'), {
    type: 'text/markdown;charset=utf-8',
  });
}

export function exportToMarkdown(doc: FolioDocument): void {
  const file = buildMarkdownFile(doc);
  downloadBlob(file, file.name);
}

export async function buildShareFile(
  doc: FolioDocument,
  format: ShareableFormat,
  bodyHtml: string,
): Promise<File> {
  switch (format) {
    case 'docx':
      return buildDocxFile(doc);
    case 'pdf':
      return buildPdfFile(doc);
    case 'html':
      return buildHtmlFile(doc, bodyHtml);
    case 'md':
      return buildMarkdownFile(doc);
  }
}

export function downloadFile(file: File): void {
  downloadBlob(file, file.name);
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
