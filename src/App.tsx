/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor, type JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import TextAlign from '@tiptap/extension-text-align';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import Link from '@tiptap/extension-link';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { Minimize2 } from 'lucide-react';

import { FontSize } from './lib/fontSize';
import {
  CalloutBox,
  ChartBlock,
  CommentAnchor,
  ExtendedImage,
  ExtendedTableCell,
  ExtendedTableHeader,
  FootnoteRef,
  LineHeight,
  MathBlock,
  PageBreak,
  SearchHighlight,
  SectionBreak,
  TextTypography,
  TrackChangesHelpers,
  TrackDeletion,
  TrackInsertion,
} from './lib/editorExtensions';
import {
  applyCapturedFormat,
  captureFormat,
  clearAllFormatting,
  extractHeadings,
} from './lib/editorActions';
import {
  computeDocumentStats,
  createDocument,
  deleteSnapshotsForDoc,
  loadLibrary,
  loadPreferences,
  loadSnapshots,
  saveLibrary,
  savePreferences,
  saveSnapshot,
} from './lib/storage';
import { idbLoadLibrary } from './lib/idb';
import { extractPlainTextFromJson } from './lib/diff';
import { buildBibliographyContent, formatInTextCitation } from './lib/citations';
import { extractChartFromActiveTable, type TableChartSeries } from './lib/tableActions';
import {
  applySmartTypography,
  scanDocForIssues,
  type ProofreadIssue,
} from './lib/proofread';
import {
  exportToDocx,
  exportToHtml,
  exportToMarkdown,
  exportToText,
  importDocumentFile,
} from './lib/exporters';
import type { DocumentTemplate } from './lib/templates';
import type {
  CitationItem,
  CitationStyle,
  DocumentComment,
  DocumentFootnote,
  DocumentSnapshot,
  EditorPreferences,
  FolioDocument,
  FormatPainterState,
  HeaderFooterConfig,
  LeftDrawerTab,
  PageSetup,
  RightDrawerTab,
  StyleOverride,
} from './types/editor';

import { ensureFontLoaded, loadFontsForDocument } from './lib/fonts';
import { TopBar } from './components/TopBar';
import { FormattingToolbar } from './components/FormattingToolbar';
import { SelectionBubbleMenu } from './components/SelectionBubbleMenu';
import { ImageFloatingBar } from './components/ImageFloatingBar';
import { HorizontalRuler } from './components/HorizontalRuler';
import { FindReplaceBar } from './components/FindReplaceBar';
import { LeftDrawer } from './components/LeftDrawer';
import { RightDrawer } from './components/RightDrawer';
import { PageThumbnailsPane } from './components/PageThumbnailsPane';
import { CommandPalette, type PaletteAction } from './components/CommandPalette';
import { SlashCommandMenu } from './components/SlashCommandMenu';
import { MobileFormatBar } from './components/MobileFormatBar';
import { MobileMoreMenu } from './components/MobileMoreMenu';
import { StatusBar } from './components/StatusBar';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Toast } from './components/Toast';
import {
  HeaderFooterModal,
  ImageModal,
  LinkModal,
  PageSetupModal,
  PrintPreviewModal,
  ShortcutsModal,
  StatsModal,
  SymbolsModal,
} from './components/Modals';
import {
  BackupModal,
  ChartFromTableModal,
  CitationsModal,
  CompareDiffModal,
  ComparePickerModal,
  FootnotesModal,
  MathModal,
  SectionBreakModal,
  TypographyModal,
} from './components/ReferenceModals';

export default function App() {
  const initialLib = useMemo(() => loadLibrary(), []);
  const initialPrefs = useMemo(() => loadPreferences(), []);

  const [docs, setDocs] = useState<FolioDocument[]>(initialLib.docs);
  const [activeDocId, setActiveDocId] = useState<string>(initialLib.activeDocId);
  const [prefs, setPrefs] = useState<EditorPreferences>(initialPrefs);
  const [snapshots, setSnapshots] = useState<DocumentSnapshot[]>(() =>
    loadSnapshots(initialLib.activeDocId),
  );

  const activeDoc = useMemo(
    () => docs.find((d) => d.id === activeDocId) || docs[0],
    [docs, activeDocId],
  );

  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved');
  const [lastSavedAt, setLastSavedAt] = useState<number>(activeDoc.metadata.updatedAt);
  const [plainText, setPlainText] = useState<string>('');
  const [proseHeight, setProseHeight] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  const [, setEditorTick] = useState<number>(0);

  // Drawers & overlays
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [leftTab, setLeftTab] = useState<LeftDrawerTab>('documents');
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [rightTab, setRightTab] = useState<RightDrawerTab>('proofread');
  const [findOpen, setFindOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [formatPainter, setFormatPainter] = useState<FormatPainterState | null>(null);

  // Slash command state
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const [slashPos, setSlashPos] = useState({ top: 120, left: 120 });

  // Modals
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [symbolsModalOpen, setSymbolsModalOpen] = useState(false);
  const [pageSetupModalOpen, setPageSetupModalOpen] = useState(false);
  const [headerFooterModalOpen, setHeaderFooterModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [mathModalOpen, setMathModalOpen] = useState(false);
  const [footnotesModalOpen, setFootnotesModalOpen] = useState(false);
  const [citationsModalOpen, setCitationsModalOpen] = useState(false);
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [typographyModalOpen, setTypographyModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [comparePickerOpen, setComparePickerOpen] = useState(false);
  const [diffTarget, setDiffTarget] = useState<{
    title: string;
    leftLabel: string;
    leftText: string;
    rightLabel: string;
    rightText: string;
  } | null>(null);
  const [chartSeries, setChartSeries] = useState<TableChartSeries | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'default' | 'error' } | null>(null);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true,
  );

  const docsRef = useRef(docs);
  const activeIdRef = useRef(activeDocId);
  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const proseWrapperRef = useRef<HTMLDivElement>(null);
  const mainScrollRef = useRef<HTMLElement>(null);
  const formatPainterRef = useRef<FormatPainterState | null>(null);
  const smartTypeRef = useRef(prefs.smartTypography);
  const trackChangesRef = useRef(Boolean(prefs.trackChanges));

  useEffect(() => {
    docsRef.current = docs;
  }, [docs]);
  useEffect(() => {
    activeIdRef.current = activeDocId;
  }, [activeDocId]);
  useEffect(() => {
    formatPainterRef.current = formatPainter;
  }, [formatPainter]);
  useEffect(() => {
    smartTypeRef.current = prefs.smartTypography;
  }, [prefs.smartTypography]);
  useEffect(() => {
    trackChangesRef.current = Boolean(prefs.trackChanges);
  }, [prefs.trackChanges]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const notify = useCallback((message: string, tone: 'default' | 'error' = 'default') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2500);
  }, []);

  const flushLibrary = useCallback(
    (nextDocs: FolioDocument[], nextActiveId: string) => {
      const res = saveLibrary(nextDocs, nextActiveId);
      if (res.ok) {
        setLastSavedAt(Date.now());
        setSaveState('saved');
      } else {
        setSaveState('error');
        notify(res.error || 'Could not save locally.', 'error');
      }
      return res.ok;
    },
    [notify],
  );

  const flushPendingSave = useCallback(() => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
      flushLibrary(docsRef.current, activeIdRef.current);
    }
  }, [flushLibrary]);

  const updateActiveDoc = useCallback(
    (updater: (doc: FolioDocument) => FolioDocument, debounce = true) => {
      setDocs((prev) => {
        const now = Date.now();
        const next = prev.map((d) => {
          if (d.id !== activeIdRef.current) return d;
          const updated = updater(d);
          return {
            ...updated,
            updatedAt: now,
            metadata: { ...updated.metadata, updatedAt: now },
          };
        });
        docsRef.current = next;
        if (debounce) {
          setSaveState('saving');
          if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = window.setTimeout(() => {
            flushLibrary(docsRef.current, activeIdRef.current);
          }, 420);
        } else {
          flushLibrary(next, activeIdRef.current);
        }
        return next;
      });
    },
    [flushLibrary],
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        history: { depth: 180 },
      }),
      Underline,
      TextStyle,
      TextTypography,
      FontSize,
      LineHeight,
      FontFamily,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TextAlign.configure({ types: ['heading', 'paragraph'], defaultAlignment: 'left' }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: true }),
      TableRow,
      ExtendedTableHeader,
      ExtendedTableCell,
      ExtendedImage,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      PageBreak,
      SectionBreak,
      CalloutBox,
      FootnoteRef,
      MathBlock,
      ChartBlock,
      CommentAnchor,
      TrackInsertion,
      TrackDeletion,
      TrackChangesHelpers,
      SearchHighlight,
      Placeholder.configure({ placeholder: 'Start writing… or type / to insert blocks' }),
    ],
    content: activeDoc.content,
    editorProps: {
      attributes: {
        class: 'folio-prose',
        spellcheck: initialPrefs.spellCheckEnabled ? 'true' : 'false',
        lang: activeDoc.metadata.language || 'en-US',
        'aria-label': 'Document body editor',
      },
      handleClick: (_view, _pos, event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest('[data-comment-id]')) {
          setRightTab('comments');
          setRightDrawerOpen(true);
          return false;
        }
        if (target?.closest('[data-footnote-id]')) {
          setFootnotesModalOpen(true);
          return false;
        }
        return false;
      },
      handleKeyDown: (view, event) => {
        if (!trackChangesRef.current) return false;
        if (event.key === 'Backspace' || event.key === 'Delete') {
          const { from, to, empty } = view.state.selection;
          const delMark = view.state.schema.marks.trackDeletion;
          if (!delMark) return false;
          if (!empty) {
            event.preventDefault();
            const tr = view.state.tr.addMark(from, to, delMark.create());
            view.dispatch(tr);
            return true;
          }
          if (event.key === 'Backspace' && from > 1) {
            const $from = view.state.doc.resolve(from);
            if ($from.parentOffset > 0) {
              event.preventDefault();
              const tr = view.state.tr.addMark(from - 1, from, delMark.create());
              view.dispatch(tr);
              return true;
            }
          }
        }
        return false;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved || !event.dataTransfer?.files?.length) return false;
        const imgFiles = Array.from(event.dataTransfer.files).filter((f) =>
          f.type.startsWith('image/'),
        );
        if (imgFiles.length === 0) return false;
        event.preventDefault();
        const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
        imgFiles.forEach((file) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result !== 'string') return;
            const node = view.state.schema.nodes.image.create({
              src: reader.result,
              alt: file.name.replace(/\.[^.]+$/, ''),
              width: '100%',
              align: 'center',
            });
            const insertPos = coords?.pos ?? view.state.selection.from;
            view.dispatch(view.state.tr.insert(insertPos, node));
            notify('Image inserted');
          };
          reader.readAsDataURL(file);
        });
        return true;
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        const imgItem = Array.from(items).find((it) => it.type.startsWith('image/'));
        if (!imgItem) return false;
        const file = imgItem.getAsFile();
        if (!file) return false;
        event.preventDefault();
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== 'string') return;
          const node = view.state.schema.nodes.image.create({
            src: reader.result,
            alt: 'Pasted image',
            width: '100%',
            align: 'center',
          });
          view.dispatch(view.state.tr.replaceSelectionWith(node));
          notify('Image pasted');
        };
        reader.readAsDataURL(file);
        return true;
      },
      handleTextInput: (view, from, to, text) => {
        let outputText = text;
        let replaceFrom = from;

        if (smartTypeRef.current) {
          const triggerChars = ['-', '.', ')', '"', "'"];
          if (triggerChars.includes(text)) {
            if (text === '"' || text === "'") {
              const prevChar = from > 0 ? view.state.doc.textBetween(from - 1, from, '') : '';
              const isOpen = !prevChar || /[\s(\[{—–]/.test(prevChar);
              outputText = text === '"' ? (isOpen ? '“' : '”') : isOpen ? '‘' : '’';
            } else {
              const lookbackStart = Math.max(0, from - 3);
              const before = view.state.doc.textBetween(lookbackStart, from, '');
              const combined = before + text;
              const converted = applySmartTypography(combined);
              if (converted !== combined) {
                let diffIdx = 0;
                while (
                  diffIdx < combined.length &&
                  diffIdx < converted.length &&
                  combined[diffIdx] === converted[diffIdx]
                ) {
                  diffIdx++;
                }
                replaceFrom = lookbackStart + diffIdx;
                outputText = converted.slice(diffIdx);
              }
            }
          }
        }

        const didSmartTransform = outputText !== text || replaceFrom !== from;
        const shouldTrack = trackChangesRef.current;

        if (!didSmartTransform && !shouldTrack) return false;

        const marks = view.state.storedMarks || view.state.selection.$from.marks();
        const tr = view.state.tr.insertText(outputText, replaceFrom, to);
        const endPos = replaceFrom + outputText.length;
        if (marks.length > 0) {
          marks.forEach((m) => tr.addMark(replaceFrom, endPos, m));
        }
        if (shouldTrack && view.state.schema.marks.trackInsertion) {
          tr.addMark(replaceFrom, endPos, view.state.schema.marks.trackInsertion.create());
        }
        view.dispatch(tr);
        return true;
      },
    },
    onCreate: ({ editor: ed }) => {
      setPlainText(ed.getText({ blockSeparator: '\n' }));
    },
    onUpdate: ({ editor: ed }) => {
      setPlainText(ed.getText({ blockSeparator: '\n' }));
      setEditorTick((t) => t + 1);
      const json: JSONContent = ed.getJSON();
      updateActiveDoc((doc) => ({ ...doc, content: json }), true);

      // Slash command detection
      const { from, empty } = ed.state.selection;
      if (empty) {
        const $from = ed.state.doc.resolve(from);
        const beforeCursor = $from.parent.textBetween(0, $from.parentOffset, '\0', '\0');
        const slashMatch = /(?:^|\s)\/([a-z0-9]*)$/i.exec(beforeCursor);
        if (slashMatch) {
          setSlashQuery(slashMatch[1]);
          try {
            const coords = ed.view.coordsAtPos(from);
            setSlashPos({ top: coords.bottom + 6, left: coords.left });
          } catch {
            // fallback position
          }
          setSlashOpen(true);
        } else {
          setSlashOpen(false);
        }
      } else {
        setSlashOpen(false);
      }
    },
    onSelectionUpdate: ({ editor: ed }) => {
      setEditorTick((t) => t + 1);
      const painter = formatPainterRef.current;
      if (painter?.active && !ed.state.selection.empty) {
        applyCapturedFormat(ed, painter);
        setFormatPainter(null);
        notify('Formatting applied');
      }
    },
    onTransaction: () => {
      setEditorTick((t) => t + 1);
    },
  });

  // Sync spellcheck & language attributes onto editor DOM
  useEffect(() => {
    if (!editor) return;
    editor.view.dom.setAttribute('spellcheck', prefs.spellCheckEnabled ? 'true' : 'false');
    editor.view.dom.setAttribute('lang', activeDoc.metadata.language || prefs.language || 'en-US');
  }, [editor, prefs.spellCheckEnabled, prefs.language, activeDoc.metadata.language]);

  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  // Apply Tailwind v4 dark mode class onto <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.darkMode);
  }, [prefs.darkMode]);

  // Flush any debounced save before tab close / reload
  useEffect(() => {
    const onBeforeUnload = () => {
      flushPendingSave();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [flushPendingSave]);

  // Lazily load any Google Fonts referenced in the active document
  useEffect(() => {
    loadFontsForDocument(activeDoc.content);
    if (activeDoc.pageSetup.fontFamily) {
      ensureFontLoaded(activeDoc.pageSetup.fontFamily);
    }
  }, [activeDoc.id, activeDoc.content, activeDoc.pageSetup.fontFamily]);

  useEffect(() => {
    document.title = activeDoc.title ? `${activeDoc.title} — Folio` : 'Folio — Word Processor';
  }, [activeDoc.title]);

  // Hydrate larger library from IndexedDB on boot if it contains newer or more docs
  useEffect(() => {
    let cancelled = false;
    idbLoadLibrary().then((idbLib) => {
      if (cancelled || !idbLib || idbLib.docs.length === 0) return;
      const localLatest = Math.max(
        0,
        ...docsRef.current.map((d) => d.metadata?.updatedAt || d.updatedAt || 0),
      );
      const idbLatest = Math.max(
        0,
        ...idbLib.docs.map((d) => d.metadata?.updatedAt || d.updatedAt || 0),
      );
      if (idbLib.docs.length > docsRef.current.length || idbLatest > localLatest + 500) {
        setDocs(idbLib.docs);
        docsRef.current = idbLib.docs;
        setActiveDocId(idbLib.activeDocId);
        activeIdRef.current = idbLib.activeDocId;
        const found = idbLib.docs.find((d) => d.id === idbLib.activeDocId) || idbLib.docs[0];
        if (editor && found) {
          editor.commands.setContent(found.content, false);
          setPlainText(editor.getText({ blockSeparator: '\n' }));
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [editor]);

  // Keep @page print rules matched to selected paper size, orientation, and margins
  useEffect(() => {
    const styleId = 'folio-dynamic-page-style';
    let el = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = styleId;
      document.head.appendChild(el);
    }
    const { widthIn, heightIn, orientation, marginsIn } = activeDoc.pageSetup;
    const w = orientation === 'landscape' ? heightIn : widthIn;
    const h = orientation === 'landscape' ? widthIn : heightIn;
    el.textContent = `@media print { @page { size: ${w}in ${h}in; margin: ${marginsIn.top}in ${marginsIn.right}in ${marginsIn.bottom}in ${marginsIn.left}in; } }`;
  }, [activeDoc.pageSetup]);

  // Inject dynamic global typography style overrides (Normal / H1-H4)
  useEffect(() => {
    const styleId = 'folio-style-overrides';
    let el = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = styleId;
      document.head.appendChild(el);
    }
    const overrides = activeDoc.pageSetup.styleOverrides;
    if (!overrides) {
      el.textContent = '';
      return;
    }
    const rules = (Object.entries(overrides) as [keyof typeof overrides, StyleOverride | undefined][])
      .map(([tag, o]) => {
        if (!o) return '';
        const decls: string[] = [];
        if (o.fontFamily) decls.push(`font-family: ${o.fontFamily}`);
        if (o.fontSize) decls.push(`font-size: ${o.fontSize}`);
        if (o.color) decls.push(`color: ${o.color}`);
        if (o.lineHeight) decls.push(`line-height: ${o.lineHeight}`);
        if (o.fontWeight) decls.push(`font-weight: ${o.fontWeight}`);
        return decls.length ? `.folio-prose ${tag} { ${decls.join('; ')}; }` : '';
      })
      .filter(Boolean)
      .join('\n');
    el.textContent = rules;
  }, [activeDoc.pageSetup.styleOverrides]);

  // Measure prose height for page estimation
  useEffect(() => {
    const el = proseWrapperRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setProseHeight(entry.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [editor]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const stats = useMemo(
    () => computeDocumentStats(plainText, proseHeight),
    [plainText, proseHeight],
  );

  const headings = useMemo(
    () => (editor ? extractHeadings(editor) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editor, plainText],
  );

  const proofreadIssues = useMemo(
    () => scanDocForIssues(editor?.state.doc || null, plainText, prefs.customDictionary, prefs.ignoredWords),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editor, plainText, prefs.customDictionary, prefs.ignoredWords],
  );

  // Keep active outline heading & current page indicator synced to cursor
  useEffect(() => {
    if (!editor) {
      setActiveHeadingId(null);
      setCurrentPage(1);
      return;
    }
    const cursorPos = editor.state.selection.from;
    if (headings.length === 0) {
      setActiveHeadingId(null);
    } else {
      let current = headings[0].id;
      for (const h of headings) {
        if (h.pos <= cursorPos) current = h.id;
        else break;
      }
      setActiveHeadingId(current);
    }

    // Estimate current page from pageBreak nodes + proportional cursor offset
    let breaksBefore = 0;
    editor.state.doc.nodesBetween(0, Math.min(cursorPos, editor.state.doc.content.size), (node) => {
      if (node.type.name === 'pageBreak' || node.type.name === 'sectionBreak') {
        breaksBefore++;
      }
    });
    const ratio = editor.state.doc.content.size > 0 ? cursorPos / editor.state.doc.content.size : 0;
    const approx = Math.max(breaksBefore + 1, Math.ceil(ratio * stats.estimatedPages));
    setCurrentPage(Math.min(Math.max(1, approx), Math.max(1, stats.estimatedPages)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, headings, stats.estimatedPages, editor?.state.selection.from]);

  // Switch active document cleanly with synchronous save flush
  const switchToDocument = useCallback(
    (doc: FolioDocument) => {
      flushPendingSave();
      setActiveDocId(doc.id);
      activeIdRef.current = doc.id;
      setSnapshots(loadSnapshots(doc.id));
      loadFontsForDocument(doc.content);
      if (doc.pageSetup.fontFamily) {
        ensureFontLoaded(doc.pageSetup.fontFamily);
      }
      if (editor) {
        editor.commands.setContent(doc.content, false);
        setPlainText(editor.getText({ blockSeparator: '\n' }));
        editor.commands.focus('start');
      }
      setLastSavedAt(doc.metadata.updatedAt);
      if (!isDesktop) setLeftDrawerOpen(false);
    },
    [editor, flushPendingSave, isDesktop],
  );

  const handleCreateBlank = useCallback(() => {
    flushPendingSave();
    const fresh = createDocument();
    const nextDocs = [fresh, ...docsRef.current];
    setDocs(nextDocs);
    docsRef.current = nextDocs;
    flushLibrary(nextDocs, fresh.id);
    switchToDocument(fresh);
    notify('New blank document created');
  }, [flushLibrary, flushPendingSave, switchToDocument, notify]);

  const handleUseTemplate = useCallback(
    (tpl: DocumentTemplate) => {
      flushPendingSave();
      const fresh = createDocument(tpl.title, tpl.content);
      const nextDocs = [fresh, ...docsRef.current];
      setDocs(nextDocs);
      docsRef.current = nextDocs;
      flushLibrary(nextDocs, fresh.id);
      switchToDocument(fresh);
      notify(`Created from “${tpl.name}”`);
    },
    [flushLibrary, flushPendingSave, switchToDocument, notify],
  );

  const handleDuplicateDoc = useCallback(
    (id: string) => {
      flushPendingSave();
      const source = docsRef.current.find((d) => d.id === id);
      if (!source) return;
      const copy = createDocument(`${source.title} (Copy)`, source.content);
      copy.pageSetup = JSON.parse(JSON.stringify(source.pageSetup));
      copy.headerFooter = { ...source.headerFooter };
      const nextDocs = [copy, ...docsRef.current];
      setDocs(nextDocs);
      docsRef.current = nextDocs;
      flushLibrary(nextDocs, copy.id);
      switchToDocument(copy);
      notify('Document duplicated');
    },
    [flushLibrary, flushPendingSave, switchToDocument, notify],
  );

  const handleConfirmDeleteDoc = useCallback(() => {
    if (!deleteTargetId) return;
    if (docsRef.current.length <= 1) {
      setDeleteTargetId(null);
      return;
    }
    const nextDocs = docsRef.current.filter((d) => d.id !== deleteTargetId);
    deleteSnapshotsForDoc(deleteTargetId);
    setDocs(nextDocs);
    docsRef.current = nextDocs;
    const nextActive =
      deleteTargetId === activeIdRef.current ? nextDocs[0] : nextDocs.find((d) => d.id === activeIdRef.current) || nextDocs[0];
    flushLibrary(nextDocs, nextActive.id);
    if (deleteTargetId === activeIdRef.current) {
      switchToDocument(nextActive);
    }
    setDeleteTargetId(null);
    notify('Document deleted');
  }, [deleteTargetId, flushLibrary, switchToDocument, notify]);

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const imported = await importDocumentFile(file);
        const fresh = createDocument(imported.title);
        const nextDocs = [fresh, ...docsRef.current];
        setDocs(nextDocs);
        docsRef.current = nextDocs;
        setActiveDocId(fresh.id);
        activeIdRef.current = fresh.id;
        if (editor) {
          editor.commands.setContent(imported.html, true);
          const json = editor.getJSON();
          const finalDocs = nextDocs.map((d) =>
            d.id === fresh.id ? { ...d, content: json } : d,
          );
          setDocs(finalDocs);
          docsRef.current = finalDocs;
          flushLibrary(finalDocs, fresh.id);
          setPlainText(editor.getText({ blockSeparator: '\n' }));
        }
        setSnapshots([]);
        if (!isDesktop) setLeftDrawerOpen(false);
        notify(`Imported “${imported.title}”`);
      } catch {
        notify('Could not import that file format.', 'error');
      }
    },
    [editor, flushLibrary, isDesktop, notify],
  );

  // Exports
  const handleExportDocx = useCallback(async () => {
    try {
      const current = docsRef.current.find((d) => d.id === activeIdRef.current) || activeDoc;
      await exportToDocx(current);
      notify('Exported Microsoft Word (.docx)');
    } catch {
      notify('Could not export .docx file.', 'error');
    }
  }, [activeDoc, notify]);

  const handleExportHtml = useCallback(() => {
    if (!editor) return;
    const current = docsRef.current.find((d) => d.id === activeIdRef.current) || activeDoc;
    exportToHtml(current, editor.getHTML());
    notify('Exported HTML (.html)');
  }, [editor, activeDoc, notify]);

  const handleExportMarkdown = useCallback(() => {
    const current = docsRef.current.find((d) => d.id === activeIdRef.current) || activeDoc;
    exportToMarkdown(current);
    notify('Exported Markdown (.md)');
  }, [activeDoc, notify]);

  const handleExportText = useCallback(() => {
    const current = docsRef.current.find((d) => d.id === activeIdRef.current) || activeDoc;
    exportToText(current, plainText);
    notify('Exported plain text (.txt)');
  }, [activeDoc, plainText, notify]);

  // Global keyboard shortcuts
  useEffect(() => {
    if (!editor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
        return;
      }
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === 's' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        const ok = flushLibrary(docsRef.current, activeIdRef.current);
        if (ok) notify('Saved locally');
      } else if (key === 'f' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        setFindOpen(true);
      } else if (key === 'k' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        setLinkModalOpen(true);
      } else if (key === 'p' && e.shiftKey && !e.altKey) {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (key === '/' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        setShortcutsModalOpen(true);
      } else if (key === '\\' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        clearAllFormatting(editor);
        notify('Formatting cleared');
      } else if (key === ',' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        editor.chain().focus().toggleSubscript().run();
      } else if (key === '.' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        editor.chain().focus().toggleSuperscript().run();
      } else if (e.altKey && !e.shiftKey) {
        if (key === '0') {
          e.preventDefault();
          editor.chain().focus().setParagraph().run();
        } else if (key === '1' || key === '2' || key === '3' || key === '4') {
          e.preventDefault();
          editor.chain().focus().toggleHeading({ level: Number(key) as 1 | 2 | 3 | 4 }).run();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editor, flushLibrary, focusMode, notify]);

  // Computed sheet geometry
  const isLandscape = activeDoc.pageSetup.orientation === 'landscape';
  const sheetWidthIn = isLandscape ? activeDoc.pageSetup.heightIn : activeDoc.pageSetup.widthIn;
  const sheetHeightIn = isLandscape ? activeDoc.pageSetup.widthIn : activeDoc.pageSetup.heightIn;
  const desktopSheetWidth = prefs.viewMode === 'web' ? 920 : Math.round(sheetWidthIn * 96);
  const desktopSheetMinHeight = prefs.viewMode === 'web' ? 760 : Math.round(sheetHeightIn * 96);
  const padTop = Math.round(activeDoc.pageSetup.marginsIn.top * 96);
  const padRight = Math.round(activeDoc.pageSetup.marginsIn.right * 96);
  const padBottom = Math.round(activeDoc.pageSetup.marginsIn.bottom * 96);
  const padLeft = Math.round(activeDoc.pageSetup.marginsIn.left * 96);
  const scaledHeight = Math.max(desktopSheetMinHeight, proseHeight + padTop + padBottom + 60) * prefs.zoom;

  const selectedQuote = useMemo(() => {
    if (!editor || editor.state.selection.empty) return '';
    return editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to, ' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, editor?.state.selection.from, editor?.state.selection.to]);

  const handleUpdatePageSetup = (patch: Partial<PageSetup>) => {
    updateActiveDoc(
      (doc) => ({ ...doc, pageSetup: { ...doc.pageSetup, ...patch } }),
      false,
    );
  };

  const handleFixIssue = (issue: ProofreadIssue) => {
    if (!editor || !issue.suggestion) return;
    if (typeof issue.from === 'number' && typeof issue.to === 'number') {
      editor.chain().focus().insertContentAt({ from: issue.from, to: issue.to }, issue.suggestion).run();
      notify('Applied suggestion');
      return;
    }
    let found: { from: number; to: number } | null = null;
    editor.state.doc.descendants((node, pos) => {
      if (found || !node.isText || !node.text) return;
      const idx = node.text.indexOf(issue.excerpt);
      if (idx !== -1) {
        found = { from: pos + idx, to: pos + idx + issue.excerpt.length };
      }
    });
    if (found) {
      const target = found as { from: number; to: number };
      editor.chain().focus().insertContentAt(target, issue.suggestion).run();
      notify('Applied suggestion');
    }
  };

  const handleCreateComment = (text: string) => {
    const newComment: DocumentComment = {
      id: `cmt-${Date.now()}`,
      author: activeDoc.metadata.author || 'Local Author',
      quote: selectedQuote.slice(0, 140),
      text,
      resolved: false,
      createdAt: Date.now(),
      replies: [],
    };
    if (editor && !editor.state.selection.empty) {
      editor.chain().focus().setCommentAnchor(newComment.id).run();
    }
    updateActiveDoc(
      (doc) => ({ ...doc, comments: [newComment, ...doc.comments] }),
      false,
    );
    notify('Comment added');
  };

  const handleJumpToCommentAnchor = (commentId: string) => {
    if (!editor) return;
    let targetPos: number | null = null;
    editor.state.doc.descendants((node, pos) => {
      if (targetPos !== null || !node.isText) return;
      if (node.marks.some((m) => m.type.name === 'commentAnchor' && m.attrs.commentId === commentId)) {
        targetPos = pos;
      }
    });
    if (targetPos !== null) {
      editor.chain().focus().setTextSelection(targetPos).scrollIntoView().run();
      notify('Jumped to highlighted passage');
    }
  };

  const handleOpenChartFromTable = () => {
    if (!editor) return;
    const series = extractChartFromActiveTable(editor);
    if (!series) {
      notify('Place cursor inside a table with label + numeric columns', 'error');
      return;
    }
    setChartSeries(series);
  };

  const handleAddFootnote = (text: string) => {
    const existing = activeDoc.footnotes || [];
    const nextNum = existing.length + 1;
    const fn: DocumentFootnote = {
      id: `fn-${Date.now()}`,
      number: nextNum,
      text,
    };
    editor?.chain().focus().insertFootnoteRef(fn.id, fn.number).run();
    updateActiveDoc((d) => ({ ...d, footnotes: [...(d.footnotes || []), fn] }), false);
    notify(`Inserted footnote [${nextNum}]`);
  };

  const handleUpdateGlobalStyle = (tag: 'p' | 'h1' | 'h2' | 'h3' | 'h4') => {
    if (!editor) return;
    const ts = editor.getAttributes('textStyle') as {
      fontFamily?: string;
      fontSize?: string;
      color?: string;
    };
    const lh =
      (editor.getAttributes('paragraph').lineHeight as string) ||
      (editor.getAttributes('heading').lineHeight as string) ||
      undefined;
    const nextOverride: StyleOverride = {
      ...(ts.fontFamily ? { fontFamily: ts.fontFamily } : {}),
      ...(ts.fontSize ? { fontSize: ts.fontSize } : {}),
      ...(ts.color ? { color: ts.color } : {}),
      ...(lh ? { lineHeight: lh } : {}),
    };
    handleUpdatePageSetup({
      styleOverrides: {
        ...(activeDoc.pageSetup.styleOverrides || {}),
        [tag]: nextOverride,
      },
    });
    notify(`Updated global ${tag === 'p' ? 'Body' : tag.toUpperCase()} style`);
  };

  const paletteActions: PaletteAction[] = useMemo(
    () => [
      { id: 'new-doc', label: 'New blank document', category: 'File', run: handleCreateBlank },
      { id: 'export-docx', label: 'Export Microsoft Word (.docx)', category: 'Export', run: handleExportDocx },
      { id: 'export-pdf', label: 'Print / Save as PDF', category: 'Export', run: () => setPrintPreviewOpen(true) },
      { id: 'export-html', label: 'Export HTML (.html)', category: 'Export', run: handleExportHtml },
      { id: 'export-md', label: 'Export Markdown (.md)', category: 'Export', run: handleExportMarkdown },
      { id: 'find', label: 'Find & replace', category: 'Edit', shortcut: 'Ctrl+F', run: () => setFindOpen(true) },
      { id: 'clear-fmt', label: 'Clear all formatting', category: 'Format', shortcut: 'Ctrl+\\', run: () => editor && clearAllFormatting(editor) },
      { id: 'insert-table', label: 'Insert 3×3 table', category: 'Insert', run: () => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
      { id: 'insert-math', label: 'Insert LaTeX math equation', category: 'Insert', run: () => setMathModalOpen(true) },
      { id: 'insert-fn', label: 'Insert footnote', category: 'Insert', run: () => setFootnotesModalOpen(true) },
      { id: 'citations', label: 'Citations & bibliography', category: 'References', run: () => setCitationsModalOpen(true) },
      { id: 'section', label: 'Insert section break', category: 'Layout', run: () => setSectionModalOpen(true) },
      { id: 'typography', label: 'Typography & global styles', category: 'Layout', run: () => setTypographyModalOpen(true) },
      { id: 'line-nums', label: 'Toggle line numbers', category: 'Layout', run: () => handleUpdatePageSetup({ showLineNumbers: !activeDoc.pageSetup.showLineNumbers }) },
      { id: 'thumbnails', label: 'Toggle page thumbnails', category: 'View', run: () => setPrefs((p) => ({ ...p, showThumbnails: !p.showThumbnails })) },
      { id: 'focus', label: 'Toggle focus mode', category: 'View', run: () => setFocusMode((v) => !v) },
      { id: 'dark', label: 'Toggle light / dark theme', category: 'View', run: () => setPrefs((p) => ({ ...p, darkMode: !p.darkMode })) },
      { id: 'track', label: 'Toggle track changes (suggesting)', category: 'Review', run: () => setPrefs((p) => ({ ...p, trackChanges: !p.trackChanges })) },
      { id: 'compare', label: 'Compare documents or snapshots', category: 'Review', run: () => setComparePickerOpen(true) },
      { id: 'backup', label: 'Offline backup bundle (.folio.json)', category: 'Storage', run: () => setBackupModalOpen(true) },
      { id: 'stats', label: 'Document statistics', category: 'Tools', run: () => setStatsModalOpen(true) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editor, handleCreateBlank, handleExportDocx, handleExportHtml, handleExportMarkdown, activeDoc.pageSetup.showLineNumbers],
  );

  const handleSelectFont = useCallback(
    (label: string, value: string) => {
      ensureFontLoaded(label);
      editor?.chain().focus().setFontFamily(value).run();
      setPrefs((p) => ({
        ...p,
        recentFonts: [label, ...p.recentFonts.filter((f) => f !== label)].slice(0, 6),
      }));
    },
    [editor],
  );

  const activeLinkHref = editor?.getAttributes('link').href || '';

  return (
    <div className="h-dvh w-full flex flex-col bg-[#f4f5f7] dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4] overflow-hidden transition-colors">
      {!focusMode && (
        <TopBar
          title={activeDoc.title}
          starred={activeDoc.metadata.starred}
          darkMode={prefs.darkMode}
          onToggleDarkMode={() => setPrefs((p) => ({ ...p, darkMode: !p.darkMode }))}
          onTitleChange={(nextTitle) =>
            updateActiveDoc((d) => ({ ...d, title: nextTitle }), false)
          }
          onToggleStar={() =>
            updateActiveDoc(
              (d) => ({ ...d, metadata: { ...d.metadata, starred: !d.metadata.starred } }),
              false,
            )
          }
          saveState={saveState}
          lastSavedAt={lastSavedAt}
          leftDrawerOpen={leftDrawerOpen}
          rightDrawerOpen={rightDrawerOpen}
          onToggleLeftDrawer={() => setLeftDrawerOpen((v) => !v)}
          onToggleRightDrawer={() => setRightDrawerOpen((v) => !v)}
          onExportDocx={handleExportDocx}
          onExportHtml={handleExportHtml}
          onExportMarkdown={handleExportMarkdown}
          onExportText={handleExportText}
          onOpenPrintPreview={() => setPrintPreviewOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
      )}

      {!focusMode && editor && (
        <FormattingToolbar
          editor={editor}
          activeTab={prefs.activeTab}
          onTabChange={(tab) => setPrefs((p) => ({ ...p, activeTab: tab }))}
          ribbonCollapsed={prefs.ribbonCollapsed}
          onToggleRibbonCollapsed={() =>
            setPrefs((p) => ({ ...p, ribbonCollapsed: !p.ribbonCollapsed }))
          }
          recentFonts={prefs.recentFonts}
          onSelectFont={handleSelectFont}
          formatPainter={formatPainter}
          onToggleFormatPainter={() => {
            if (formatPainter?.active) {
              setFormatPainter(null);
            } else {
              setFormatPainter(captureFormat(editor));
              notify('Select text to apply copied formatting');
            }
          }}
          pageSetup={activeDoc.pageSetup}
          onUpdatePageSetup={handleUpdatePageSetup}
          viewMode={prefs.viewMode}
          onViewModeChange={(mode) => setPrefs((p) => ({ ...p, viewMode: mode }))}
          showRuler={prefs.showRuler}
          onToggleRuler={() => setPrefs((p) => ({ ...p, showRuler: !p.showRuler }))}
          showFormattingMarks={prefs.showFormattingMarks}
          onToggleFormattingMarks={() =>
            setPrefs((p) => ({ ...p, showFormattingMarks: !p.showFormattingMarks }))
          }
          spellCheckEnabled={prefs.spellCheckEnabled}
          onToggleSpellCheck={() =>
            setPrefs((p) => ({ ...p, spellCheckEnabled: !p.spellCheckEnabled }))
          }
          smartTypography={prefs.smartTypography}
          onToggleSmartTypography={() =>
            setPrefs((p) => ({ ...p, smartTypography: !p.smartTypography }))
          }
          onOpenFind={() => setFindOpen(true)}
          onOpenLinkModal={() => setLinkModalOpen(true)}
          onOpenImageModal={() => setImageModalOpen(true)}
          onOpenSymbolsModal={() => setSymbolsModalOpen(true)}
          onOpenPageSetupModal={() => setPageSetupModalOpen(true)}
          onOpenHeaderFooterModal={() => setHeaderFooterModalOpen(true)}
          onOpenStatsModal={() => setStatsModalOpen(true)}
          onOpenShortcutsModal={() => setShortcutsModalOpen(true)}
          onOpenOutline={() => {
            setLeftTab('outline');
            setLeftDrawerOpen(true);
          }}
          onOpenProofread={() => {
            setRightTab('proofread');
            setRightDrawerOpen(true);
          }}
          onOpenDictionary={() => {
            setRightTab('dictionary');
            setRightDrawerOpen(true);
          }}
          onAddComment={() => {
            setRightTab('comments');
            setRightDrawerOpen(true);
          }}
          onEnterFocusMode={() => {
            setLeftDrawerOpen(false);
            setRightDrawerOpen(false);
            setFindOpen(false);
            setFocusMode(true);
            notify('Focus mode enabled — press Esc to exit');
          }}
          onApplyTheme={(fontFamily, pageBg) => {
            ensureFontLoaded(fontFamily);
            handleUpdatePageSetup({ fontFamily, backgroundColor: pageBg });
            notify('Theme applied');
          }}
          onNotify={notify}
          showThumbnails={Boolean(prefs.showThumbnails)}
          onToggleThumbnails={() => setPrefs((p) => ({ ...p, showThumbnails: !p.showThumbnails }))}
          trackChanges={Boolean(prefs.trackChanges)}
          onToggleTrackChanges={() => {
            setPrefs((p) => ({ ...p, trackChanges: !p.trackChanges }));
            notify(!prefs.trackChanges ? 'Suggesting mode enabled' : 'Editing mode enabled');
          }}
          onAcceptAllChanges={() => {
            editor.commands.acceptAllTrackedChanges();
            notify('Accepted all tracked changes');
          }}
          onRejectAllChanges={() => {
            editor.commands.rejectAllTrackedChanges();
            notify('Rejected all tracked changes');
          }}
          showLineNumbers={Boolean(activeDoc.pageSetup.showLineNumbers)}
          onToggleLineNumbers={() =>
            handleUpdatePageSetup({ showLineNumbers: !activeDoc.pageSetup.showLineNumbers })
          }
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenTypographyModal={() => setTypographyModalOpen(true)}
          onOpenFootnotesModal={() => setFootnotesModalOpen(true)}
          onOpenMathModal={() => setMathModalOpen(true)}
          onOpenCitationsModal={() => setCitationsModalOpen(true)}
          onOpenSectionModal={() => setSectionModalOpen(true)}
          onOpenCompareModal={() => setComparePickerOpen(true)}
          onOpenBackupModal={() => setBackupModalOpen(true)}
          onCreateChartFromTable={handleOpenChartFromTable}
        />
      )}

      {!focusMode && editor && (
        <FindReplaceBar
          editor={editor}
          open={findOpen}
          onClose={() => setFindOpen(false)}
          onNotify={notify}
        />
      )}

      {focusMode && (
        <button
          type="button"
          onClick={() => setFocusMode(false)}
          className="no-print fixed top-4 right-4 z-40 h-9 px-3 rounded-lg bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-md text-[12.5px] font-medium text-[#141821] dark:text-[#e8ecf4] inline-flex items-center gap-1.5 hover:bg-[#f8f9fb] dark:hover:bg-[#1f2633]"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          Exit focus
        </button>
      )}

      {/* Middle Studio Area: Left Drawer + Ruler/Canvas + Right Drawer */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {!focusMode && (
          <LeftDrawer
            open={leftDrawerOpen}
            tab={leftTab}
            onTabChange={setLeftTab}
            onClose={() => setLeftDrawerOpen(false)}
            docs={docs}
            activeDocId={activeDoc.id}
            onSelectDoc={(id) => {
              const found = docs.find((d) => d.id === id);
              if (found) switchToDocument(found);
            }}
            onCreateBlank={handleCreateBlank}
            onUseTemplate={handleUseTemplate}
            onDuplicateDoc={handleDuplicateDoc}
            onDeleteDoc={(id) => setDeleteTargetId(id)}
            onToggleStarDoc={(id) => {
              setDocs((prev) => {
                const next = prev.map((d) =>
                  d.id === id ? { ...d, metadata: { ...d.metadata, starred: !d.metadata.starred } } : d,
                );
                flushLibrary(next, activeIdRef.current);
                return next;
              });
            }}
            onImportFile={handleImportFile}
            headings={headings}
            activeHeadingId={activeHeadingId}
            onJumpToHeading={(pos) => {
              if (!editor) return;
              editor.chain().focus().setTextSelection(pos + 1).scrollIntoView().run();
              if (!isDesktop) setLeftDrawerOpen(false);
            }}
            snapshots={snapshots}
            onSaveSnapshot={(label) => {
              const next = saveSnapshot(activeDoc, label, stats.words);
              setSnapshots(next);
              notify('Snapshot saved');
            }}
            onRestoreSnapshot={(snap) => {
              if (!editor) return;
              editor.commands.setContent(snap.content, true);
              updateActiveDoc((d) => ({ ...d, title: snap.title, content: snap.content }), false);
              notify(`Restored “${snap.label}”`);
            }}
            onDiffSnapshot={(snap) => {
              setDiffTarget({
                title: `Snapshot diff: ${snap.label}`,
                leftLabel: `Snapshot: ${snap.label}`,
                leftText: extractPlainTextFromJson(snap.content),
                rightLabel: 'Current document',
                rightText: plainText,
              });
            }}
            onOpenBackup={() => setBackupModalOpen(true)}
          />
        )}

        {!focusMode && prefs.showThumbnails && (
          <PageThumbnailsPane
            open={Boolean(prefs.showThumbnails)}
            pageCount={stats.estimatedPages}
            currentPage={currentPage}
            plainText={plainText}
            onSelectPage={(pageNum) => {
              const scroller = mainScrollRef.current;
              if (!scroller) return;
              const targetRatio = (pageNum - 1) / Math.max(1, stats.estimatedPages);
              scroller.scrollTo({ top: targetRatio * scroller.scrollHeight, behavior: 'smooth' });
              setCurrentPage(pageNum);
            }}
            onClose={() => setPrefs((p) => ({ ...p, showThumbnails: false }))}
          />
        )}

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {!focusMode && prefs.showRuler && prefs.viewMode === 'page' && (
            <HorizontalRuler
              pageSetup={activeDoc.pageSetup}
              zoom={prefs.zoom}
              onChangeMargins={(patch) =>
                handleUpdatePageSetup({
                  marginsIn: { ...activeDoc.pageSetup.marginsIn, ...patch },
                })
              }
            />
          )}

          {/* Main Writing Canvas — single EditorContent mount */}
          <main
            ref={mainScrollRef}
            className={`print-scroll-reset flex-1 overflow-auto md:py-7 md:px-6 pb-20 md:pb-10 ${
              prefs.showFormattingMarks ? 'show-formatting-marks' : ''
            } ${
              activeDoc.pageSetup.showLineNumbers ? 'show-line-numbers' : ''
            } ${
              activeDoc.pageSetup.columns === 2
                ? 'folio-columns-2'
                : activeDoc.pageSetup.columns === 3
                  ? 'folio-columns-3'
                  : ''
            }`}
          >
            <div className="md:flex md:justify-center min-h-full">
              <div
                style={
                  isDesktop
                    ? {
                        width: `${desktopSheetWidth * prefs.zoom}px`,
                        minHeight: `${scaledHeight}px`,
                      }
                    : undefined
                }
                className="w-full min-h-full md:min-h-0 md:shrink-0 relative"
              >
                <div
                  onClick={(e) => {
                    if (e.target === e.currentTarget && editor) {
                      editor.chain().focus('end').run();
                    }
                  }}
                  style={
                    isDesktop
                      ? {
                          width: `${desktopSheetWidth}px`,
                          minHeight: `${desktopSheetMinHeight}px`,
                          paddingTop: `${padTop}px`,
                          paddingRight: `${padRight}px`,
                          paddingBottom: `${padBottom}px`,
                          paddingLeft: `${padLeft}px`,
                          backgroundColor: activeDoc.pageSetup.backgroundColor,
                          borderColor: activeDoc.pageSetup.pageBorder ? '#64748b' : '#e2e5eb',
                          borderWidth: activeDoc.pageSetup.pageBorder ? '1.5px' : '1px',
                          transform: `scale(${prefs.zoom})`,
                          transformOrigin: 'top left',
                        }
                      : {
                          backgroundColor: activeDoc.pageSetup.backgroundColor,
                        }
                  }
                  className="print-sheet relative w-full min-h-full bg-white px-5 pt-6 pb-24 md:shadow-[0_2px_12px_rgba(20,24,33,0.06)] md:rounded-[2px] cursor-text overflow-hidden"
                >
                  {/* Watermark */}
                  {activeDoc.pageSetup.watermark.enabled && activeDoc.pageSetup.watermark.text && (
                    <div
                      aria-hidden="true"
                      style={{
                        opacity: activeDoc.pageSetup.watermark.opacity,
                        transform: `translate(-50%, -50%) rotate(${activeDoc.pageSetup.watermark.angle}deg)`,
                      }}
                      className="pointer-events-none select-none absolute top-1/2 left-1/2 text-[54px] md:text-[76px] font-bold tracking-[0.18em] text-[#141821] whitespace-nowrap z-0"
                    >
                      {activeDoc.pageSetup.watermark.text}
                    </div>
                  )}

                  {/* Running Header */}
                  {activeDoc.headerFooter.enabled && activeDoc.headerFooter.headerText && (
                    <div
                      onDoubleClick={() => setHeaderFooterModalOpen(true)}
                      title="Double-click to edit header"
                      className="relative z-10 text-[11px] text-[#5c6475] pb-2 mb-5 border-b border-[#e2e5eb] flex items-center justify-between cursor-pointer select-none"
                    >
                      <span>{activeDoc.headerFooter.headerText}</span>
                    </div>
                  )}

                  <div
                    ref={proseWrapperRef}
                    style={{
                      ['--font-doc' as string]: activeDoc.pageSetup.fontFamily || undefined,
                      ['--folio-col-gap' as string]: `${activeDoc.pageSetup.columnGapIn || 0.4}in`,
                    }}
                    className="relative z-10"
                  >
                    {editor && (
                      <>
                        <SelectionBubbleMenu
                          editor={editor}
                          onOpenLinkModal={() => setLinkModalOpen(true)}
                          onAddComment={() => {
                            setRightTab('comments');
                            setRightDrawerOpen(true);
                          }}
                        />
                        <ImageFloatingBar editor={editor} />
                      </>
                    )}
                    <EditorContent editor={editor} />
                  </div>

                  {/* Active Footnotes List */}
                  {activeDoc.footnotes && activeDoc.footnotes.length > 0 && (
                    <section
                      aria-label="Document footnotes"
                      className="relative z-10 mt-8 pt-3 border-t border-[#d5dae3] text-[11px] text-[#475569] space-y-1"
                    >
                      {activeDoc.footnotes.map((fn) => (
                        <div key={fn.id} className="flex gap-1.5">
                          <span className="font-mono font-semibold text-[#1d4ed8]">[{fn.number}]</span>
                          <span>{fn.text}</span>
                        </div>
                      ))}
                    </section>
                  )}

                  {/* Running Footer */}
                  {activeDoc.headerFooter.enabled &&
                    (activeDoc.headerFooter.footerText || activeDoc.headerFooter.showPageNumbers) && (
                      <div
                        onDoubleClick={() => setHeaderFooterModalOpen(true)}
                        title="Double-click to edit footer"
                        className="relative z-10 text-[11px] text-[#5c6475] pt-2 mt-10 border-t border-[#e2e5eb] flex items-center justify-between cursor-pointer select-none"
                      >
                        <span>{activeDoc.headerFooter.footerText}</span>
                        {activeDoc.headerFooter.showPageNumbers && (
                          <span className="font-mono tabular-nums">
                            Page {currentPage}
                            {activeDoc.headerFooter.pageNumberFormat === 'pageOfTotal'
                              ? ` of ${stats.estimatedPages}`
                              : ''}
                          </span>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </div>
          </main>
        </div>

        {!focusMode && (
          <RightDrawer
            open={rightDrawerOpen}
            tab={rightTab}
            onTabChange={setRightTab}
            onClose={() => setRightDrawerOpen(false)}
            spellCheckEnabled={prefs.spellCheckEnabled}
            onToggleSpellCheck={() =>
              setPrefs((p) => ({ ...p, spellCheckEnabled: !p.spellCheckEnabled }))
            }
            smartTypography={prefs.smartTypography}
            onToggleSmartTypography={() =>
              setPrefs((p) => ({ ...p, smartTypography: !p.smartTypography }))
            }
            language={activeDoc.metadata.language || prefs.language}
            onLanguageChange={(lang) => {
              setPrefs((p) => ({ ...p, language: lang }));
              updateActiveDoc((d) => ({ ...d, metadata: { ...d.metadata, language: lang } }), false);
            }}
            issues={proofreadIssues}
            onIgnoreIssueWord={(wordKey) => {
              setPrefs((p) => ({
                ...p,
                ignoredWords: Array.from(new Set([...p.ignoredWords, wordKey])),
              }));
              notify('Ignored for this session');
            }}
            onAddIssueToDictionary={(word) => {
              setPrefs((p) => ({
                ...p,
                customDictionary: Array.from(new Set([...p.customDictionary, word])),
              }));
              notify(`Added “${word}” to dictionary`);
            }}
            onFixIssue={handleFixIssue}
            customDictionary={prefs.customDictionary}
            onAddDictionaryWord={(word) => {
              setPrefs((p) => ({
                ...p,
                customDictionary: Array.from(new Set([...p.customDictionary, word])),
              }));
              notify(`Added “${word}”`);
            }}
            onRemoveDictionaryWord={(word) => {
              setPrefs((p) => ({
                ...p,
                customDictionary: p.customDictionary.filter((w) => w !== word),
              }));
            }}
            onImportDictionaryWords={(words) => {
              setPrefs((p) => ({
                ...p,
                customDictionary: Array.from(new Set([...p.customDictionary, ...words])),
              }));
              notify(`Imported ${words.length} dictionary words`);
            }}
            comments={activeDoc.comments}
            onCreateComment={handleCreateComment}
            onReplyComment={(commentId, text) => {
              updateActiveDoc(
                (doc) => ({
                  ...doc,
                  comments: doc.comments.map((c) =>
                    c.id === commentId
                      ? {
                          ...c,
                          replies: [
                            ...c.replies,
                            {
                              id: `rep-${Date.now()}`,
                              author: doc.metadata.author || 'Local Author',
                              text,
                              createdAt: Date.now(),
                            },
                          ],
                        }
                      : c,
                  ),
                }),
                false,
              );
            }}
            onToggleResolveComment={(commentId) => {
              updateActiveDoc(
                (doc) => ({
                  ...doc,
                  comments: doc.comments.map((c) =>
                    c.id === commentId ? { ...c, resolved: !c.resolved } : c,
                  ),
                }),
                false,
              );
            }}
            onDeleteComment={(commentId) => {
              editor?.commands.unsetCommentAnchor(commentId);
              updateActiveDoc(
                (doc) => ({
                  ...doc,
                  comments: doc.comments.filter((c) => c.id !== commentId),
                }),
                false,
              );
            }}
            selectedQuote={selectedQuote}
            trackChanges={Boolean(prefs.trackChanges)}
            onToggleTrackChanges={() => {
              setPrefs((p) => ({ ...p, trackChanges: !p.trackChanges }));
              notify(!prefs.trackChanges ? 'Suggesting mode enabled' : 'Editing mode enabled');
            }}
            onAcceptAllChanges={() => {
              editor?.commands.acceptAllTrackedChanges();
              notify('Accepted all tracked changes');
            }}
            onRejectAllChanges={() => {
              editor?.commands.rejectAllTrackedChanges();
              notify('Rejected all tracked changes');
            }}
            onJumpToCommentAnchor={handleJumpToCommentAnchor}
            onOpenCompare={() => setComparePickerOpen(true)}
          />
        )}
      </div>

      {/* Desktop Status Bar */}
      {!focusMode && (
        <StatusBar
          stats={stats}
          currentPage={currentPage}
          trackChanges={Boolean(prefs.trackChanges)}
          zoom={prefs.zoom}
          spellCheckEnabled={prefs.spellCheckEnabled}
          onZoomChange={(zoom) => setPrefs((p) => ({ ...p, zoom }))}
          onToggleSpellCheck={() =>
            setPrefs((p) => ({ ...p, spellCheckEnabled: !p.spellCheckEnabled }))
          }
          onOpenPalette={() => setPaletteOpen(true)}
        />
      )}

      {/* Mobile Sticky Thumb-Zone Bar & Full Sheet */}
      {!focusMode && editor && (
        <MobileFormatBar
          editor={editor}
          recentFonts={prefs.recentFonts}
          onSelectFont={handleSelectFont}
          onNotify={notify}
          onOpenLinkModal={() => setLinkModalOpen(true)}
          onOpenImageModal={() => setImageModalOpen(true)}
          onOpenSymbolsModal={() => setSymbolsModalOpen(true)}
        />
      )}

      {/* Mobile Options Sheet */}
      <MobileMoreMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        stats={stats}
        darkMode={prefs.darkMode}
        onToggleDarkMode={() => setPrefs((p) => ({ ...p, darkMode: !p.darkMode }))}
        spellCheckEnabled={prefs.spellCheckEnabled}
        lastSavedAt={lastSavedAt}
        onToggleSpellCheck={() =>
          setPrefs((p) => ({ ...p, spellCheckEnabled: !p.spellCheckEnabled }))
        }
        onOpenLibrary={() => {
          setLeftTab('documents');
          setLeftDrawerOpen(true);
        }}
        onOpenOutline={() => {
          setLeftTab('outline');
          setLeftDrawerOpen(true);
        }}
        onOpenFind={() => setFindOpen(true)}
        onOpenProofread={() => {
          setRightTab('proofread');
          setRightDrawerOpen(true);
        }}
        onOpenDictionary={() => {
          setRightTab('dictionary');
          setRightDrawerOpen(true);
        }}
        onOpenComments={() => {
          setRightTab('comments');
          setRightDrawerOpen(true);
        }}
        onOpenPageSetup={() => setPageSetupModalOpen(true)}
        onOpenHeaderFooter={() => setHeaderFooterModalOpen(true)}
        onNewDocument={handleCreateBlank}
        onExportDocx={handleExportDocx}
        onExportHtml={handleExportHtml}
        onExportMarkdown={handleExportMarkdown}
        onOpenPrintPreview={() => setPrintPreviewOpen(true)}
        trackChanges={Boolean(prefs.trackChanges)}
        onToggleTrackChanges={() => setPrefs((p) => ({ ...p, trackChanges: !p.trackChanges }))}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenFootnotes={() => setFootnotesModalOpen(true)}
        onOpenMath={() => setMathModalOpen(true)}
        onOpenCitations={() => setCitationsModalOpen(true)}
        onOpenCompare={() => setComparePickerOpen(true)}
        onOpenBackup={() => setBackupModalOpen(true)}
      />

      {/* Modals */}
      <LinkModal
        open={linkModalOpen}
        initialUrl={activeLinkHref}
        onClose={() => setLinkModalOpen(false)}
        onApply={(url) => {
          if (!editor) return;
          const normalized = /^https?:\/\/|^mailto:/i.test(url) ? url : `https://${url}`;
          editor.chain().focus().extendMarkRange('link').setLink({ href: normalized }).run();
          notify('Link applied');
        }}
        onRemove={() => {
          editor?.chain().focus().extendMarkRange('link').unsetLink().run();
          notify('Link removed');
        }}
      />

      <ImageModal
        open={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onInsert={(opts) => {
          editor
            ?.chain()
            .focus()
            .setImage(opts)
            .run();
          notify('Image inserted');
        }}
      />

      <SymbolsModal
        open={symbolsModalOpen}
        onClose={() => setSymbolsModalOpen(false)}
        onInsert={(sym) => {
          editor?.chain().focus().insertContent(sym).run();
        }}
      />

      <PageSetupModal
        open={pageSetupModalOpen}
        pageSetup={activeDoc.pageSetup}
        onClose={() => setPageSetupModalOpen(false)}
        onChange={(next) => {
          updateActiveDoc((d) => ({ ...d, pageSetup: next }), false);
          notify('Page layout updated');
        }}
      />

      <HeaderFooterModal
        open={headerFooterModalOpen}
        config={activeDoc.headerFooter}
        docTitle={activeDoc.title}
        onClose={() => setHeaderFooterModalOpen(false)}
        onChange={(next: HeaderFooterConfig) => {
          updateActiveDoc((d) => ({ ...d, headerFooter: next }), false);
          notify('Header & footer updated');
        }}
      />

      <StatsModal
        open={statsModalOpen}
        stats={stats}
        onClose={() => setStatsModalOpen(false)}
      />

      <ShortcutsModal
        open={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />

      <PrintPreviewModal
        open={printPreviewOpen}
        title={activeDoc.title}
        bodyHtml={editor?.getHTML() || ''}
        pageSetup={activeDoc.pageSetup}
        headerFooter={activeDoc.headerFooter}
        estimatedPages={stats.estimatedPages}
        onClose={() => setPrintPreviewOpen(false)}
        onPrint={() => window.print()}
        onExportDocx={handleExportDocx}
        onExportHtml={handleExportHtml}
        onExportMarkdown={handleExportMarkdown}
        onExportText={handleExportText}
      />

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete this document?"
        description="This permanently removes the document and its saved snapshots from your browser."
        confirmLabel="Delete document"
        onConfirm={handleConfirmDeleteDoc}
        onCancel={() => setDeleteTargetId(null)}
      />

      {editor && (
        <SlashCommandMenu
          editor={editor}
          open={slashOpen}
          query={slashQuery}
          position={slashPos}
          onClose={() => setSlashOpen(false)}
          extras={{
            onOpenImageModal: () => setImageModalOpen(true),
            onOpenMathModal: () => setMathModalOpen(true),
            onOpenFootnoteModal: () => setFootnotesModalOpen(true),
            onOpenSectionModal: () => setSectionModalOpen(true),
          }}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        actions={paletteActions}
        onClose={() => setPaletteOpen(false)}
      />

      <MathModal
        open={mathModalOpen}
        onClose={() => setMathModalOpen(false)}
        onInsert={(latex, display) => {
          editor?.chain().focus().insertMathBlock(latex, display).run();
          notify('Equation inserted');
        }}
      />

      <FootnotesModal
        open={footnotesModalOpen}
        footnotes={activeDoc.footnotes || []}
        onClose={() => setFootnotesModalOpen(false)}
        onAddFootnote={handleAddFootnote}
        onUpdateFootnote={(id, text) =>
          updateActiveDoc(
            (d) => ({
              ...d,
              footnotes: (d.footnotes || []).map((f) => (f.id === id ? { ...f, text } : f)),
            }),
            true,
          )
        }
        onDeleteFootnote={(id) =>
          updateActiveDoc(
            (d) => ({
              ...d,
              footnotes: (d.footnotes || [])
                .filter((f) => f.id !== id)
                .map((f, i) => ({ ...f, number: i + 1 })),
            }),
            false,
          )
        }
      />

      <CitationsModal
        open={citationsModalOpen}
        citations={activeDoc.citations || []}
        style={activeDoc.citationStyle || 'APA'}
        onClose={() => setCitationsModalOpen(false)}
        onStyleChange={(style: CitationStyle) =>
          updateActiveDoc((d) => ({ ...d, citationStyle: style }), false)
        }
        onAddCitation={(item) => {
          const next: CitationItem = { id: `cit-${Date.now()}`, ...item };
          updateActiveDoc((d) => ({ ...d, citations: [...(d.citations || []), next] }), false);
          notify('Citation source saved');
        }}
        onDeleteCitation={(id) =>
          updateActiveDoc(
            (d) => ({ ...d, citations: (d.citations || []).filter((c) => c.id !== id) }),
            false,
          )
        }
        onInsertInText={(item) => {
          const formatted = formatInTextCitation(item, activeDoc.citationStyle || 'APA');
          editor?.chain().focus().insertContent(` ${formatted} `).run();
          notify(`Inserted ${formatted}`);
        }}
        onInsertBibliography={() => {
          const nodes = buildBibliographyContent(
            activeDoc.citations || [],
            activeDoc.citationStyle || 'APA',
          );
          editor?.chain().focus('end').insertContent(nodes).run();
          notify('Inserted bibliography');
        }}
      />

      <SectionBreakModal
        open={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        onInsert={(opts) => {
          editor?.chain().focus().insertSectionBreak(opts).run();
          notify(`Inserted section break: ${opts.label}`);
        }}
      />

      <TypographyModal
        open={typographyModalOpen}
        onClose={() => setTypographyModalOpen(false)}
        onApplyParagraphSpacing={(before, after) => {
          editor?.chain().focus().setParagraphSpacing(before, after).run();
          notify('Paragraph spacing applied');
        }}
        onApplyLetterSpacing={(val) => {
          editor?.chain().focus().setLetterSpacing(val).run();
        }}
        onApplyUnderlineStyle={(style) => {
          editor?.chain().focus().setUnderlineStyle(style).run();
        }}
        onToggleSmallCaps={() => {
          editor?.chain().focus().toggleSmallCaps().run();
        }}
        onUpdateGlobalStyle={handleUpdateGlobalStyle}
      />

      <ChartFromTableModal
        open={Boolean(chartSeries)}
        series={chartSeries}
        onClose={() => setChartSeries(null)}
        onInsert={(opts) => {
          editor?.chain().focus().insertChartBlock(opts).run();
          notify('Chart inserted');
        }}
      />

      <ComparePickerModal
        open={comparePickerOpen}
        docs={docs}
        activeDoc={activeDoc}
        snapshots={snapshots}
        onClose={() => setComparePickerOpen(false)}
        onSelectTarget={(label, text) => {
          setDiffTarget({
            title: `Compare: ${activeDoc.title} vs ${label}`,
            leftLabel: label,
            leftText: text,
            rightLabel: activeDoc.title,
            rightText: plainText,
          });
        }}
      />

      <CompareDiffModal
        open={Boolean(diffTarget)}
        title={diffTarget?.title || 'Document diff'}
        leftLabel={diffTarget?.leftLabel || 'Previous'}
        leftText={diffTarget?.leftText || ''}
        rightLabel={diffTarget?.rightLabel || 'Current'}
        rightText={diffTarget?.rightText || ''}
        onClose={() => setDiffTarget(null)}
      />

      <BackupModal
        open={backupModalOpen}
        docs={docs}
        onClose={() => setBackupModalOpen(false)}
        onImportBundle={(importedDocs) => {
          const merged = [...importedDocs, ...docsRef.current.filter((d) => !importedDocs.some((x) => x.id === d.id))];
          setDocs(merged);
          docsRef.current = merged;
          flushLibrary(merged, importedDocs[0].id);
          switchToDocument(importedDocs[0]);
          notify(`Restored ${importedDocs.length} document${importedDocs.length === 1 ? '' : 's'}`);
        }}
      />

      <Toast message={toast?.message || null} tone={toast?.tone} />
    </div>
  );
}
