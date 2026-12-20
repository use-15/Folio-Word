import type { JSONContent } from '@tiptap/react';
import {
  idbDeleteSnapshots,
  idbSaveLibrary,
  idbSaveSnapshots,
} from './idb';
import {
  DEFAULT_HEADER_FOOTER,
  DEFAULT_PAGE_SETUP,
  DEFAULT_WELCOME_CONTENT,
  type DocumentSnapshot,
  type DocumentStats,
  type EditorPreferences,
  type FolioDocument,
} from '../types/editor';

const DOCS_LIST_KEY = 'folio.documents.v2';
const ACTIVE_ID_KEY = 'folio.activeDocId.v2';
const LEGACY_DOC_KEY = 'folio.activeDocument.v1';
const SNAPSHOTS_KEY = 'folio.snapshots.v2';
const PREFS_KEY = 'folio.preferences.v2';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeDocument(raw: Partial<FolioDocument>): FolioDocument {
  const now = Date.now();
  const createdAt = raw.metadata?.createdAt ?? raw.createdAt ?? now;
  const updatedAt = raw.metadata?.updatedAt ?? raw.updatedAt ?? now;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('doc'),
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'Untitled Document',
    content: raw.content || { type: 'doc', content: [{ type: 'paragraph' }] },
    pageSetup: {
      ...DEFAULT_PAGE_SETUP,
      ...(raw.pageSetup || {}),
      marginsIn: {
        ...DEFAULT_PAGE_SETUP.marginsIn,
        ...(raw.pageSetup?.marginsIn || {}),
      },
      watermark: {
        ...DEFAULT_PAGE_SETUP.watermark,
        ...(raw.pageSetup?.watermark || {}),
      },
    },
    headerFooter: {
      ...DEFAULT_HEADER_FOOTER,
      ...(raw.headerFooter || {}),
    },
    comments: Array.isArray(raw.comments) ? raw.comments : [],
    footnotes: Array.isArray(raw.footnotes) ? raw.footnotes : [],
    citations: Array.isArray(raw.citations) ? raw.citations : [],
    citationStyle:
      raw.citationStyle === 'MLA' || raw.citationStyle === 'Chicago'
        ? raw.citationStyle
        : 'APA',
    metadata: {
      author: raw.metadata?.author || 'Local Author',
      language: raw.metadata?.language || 'en-US',
      starred: Boolean(raw.metadata?.starred),
      tags: Array.isArray(raw.metadata?.tags) ? raw.metadata.tags : [],
      createdAt,
      updatedAt,
    },
    createdAt,
    updatedAt,
  };
}

export function createDocument(
  title = 'Untitled Document',
  content: JSONContent = { type: 'doc', content: [{ type: 'paragraph', attrs: { textAlign: 'left' } }] },
): FolioDocument {
  const now = Date.now();
  return normalizeDocument({
    id: makeId('doc'),
    title,
    content,
    createdAt: now,
    updatedAt: now,
  });
}

export function createWelcomeDocument(): FolioDocument {
  const now = Date.now();
  return normalizeDocument({
    id: 'doc-welcome',
    title: 'Folio Complete Writing Studio',
    content: DEFAULT_WELCOME_CONTENT,
    createdAt: now,
    updatedAt: now,
    metadata: {
      author: 'Local Author',
      language: 'en-US',
      starred: true,
      tags: ['Guide'],
      createdAt: now,
      updatedAt: now,
    },
  });
}

export function loadLibrary(): { docs: FolioDocument[]; activeDocId: string } {
  try {
    const rawList = window.localStorage.getItem(DOCS_LIST_KEY);
    if (rawList) {
      const parsed = JSON.parse(rawList) as Partial<FolioDocument>[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const docs = parsed.map(normalizeDocument);
        const savedActive = window.localStorage.getItem(ACTIVE_ID_KEY);
        const activeDocId =
          savedActive && docs.some((d) => d.id === savedActive) ? savedActive : docs[0].id;
        return { docs, activeDocId };
      }
    }

    // Migrate Phase 1 single document seamlessly if present
    const legacyRaw = window.localStorage.getItem(LEGACY_DOC_KEY);
    if (legacyRaw) {
      const legacyDoc = normalizeDocument(JSON.parse(legacyRaw) as Partial<FolioDocument>);
      saveLibrary([legacyDoc], legacyDoc.id);
      return { docs: [legacyDoc], activeDocId: legacyDoc.id };
    }
  } catch {
    // Recover gracefully with fresh welcome document
  }

  const welcome = createWelcomeDocument();
  saveLibrary([welcome], welcome.id);
  return { docs: [welcome], activeDocId: welcome.id };
}

export function saveLibrary(
  docs: FolioDocument[],
  activeDocId: string,
): { ok: boolean; error?: string } {
  // Always mirror asynchronously to IndexedDB for large docs/images beyond 5MB
  void idbSaveLibrary(docs, activeDocId);
  try {
    window.localStorage.setItem(DOCS_LIST_KEY, JSON.stringify(docs));
    window.localStorage.setItem(ACTIVE_ID_KEY, activeDocId);
    return { ok: true };
  } catch {
    // IndexedDB takes over cleanly when localStorage hits its quota
    return { ok: true };
  }
}

export function loadSnapshots(docId: string): DocumentSnapshot[] {
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as Record<string, DocumentSnapshot[]>;
    return Array.isArray(all[docId]) ? all[docId] : [];
  } catch {
    return [];
  }
}

export function saveSnapshot(doc: FolioDocument, label: string, wordCount: number): DocumentSnapshot[] {
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_KEY);
    const all: Record<string, DocumentSnapshot[]> = raw ? JSON.parse(raw) : {};
    const existing = Array.isArray(all[doc.id]) ? all[doc.id] : [];
    const next: DocumentSnapshot[] = [
      {
        id: makeId('snap'),
        label,
        title: doc.title,
        content: doc.content,
        createdAt: Date.now(),
        wordCount,
      },
      ...existing,
    ].slice(0, 20);
    all[doc.id] = next;
    void idbSaveSnapshots(doc.id, next);
    window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(all));
    return next;
  } catch {
    return loadSnapshots(doc.id);
  }
}

export function deleteSnapshotsForDoc(docId: string): void {
  void idbDeleteSnapshots(docId);
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return;
    const all = JSON.parse(raw) as Record<string, DocumentSnapshot[]>;
    delete all[docId];
    window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(all));
  } catch {
    // Non-fatal
  }
}

export function loadPreferences(): EditorPreferences {
  const fallback: EditorPreferences = {
    activeTab: 'home',
    zoom: 1,
    viewMode: 'page',
    spellCheckEnabled: true,
    showRuler: true,
    showFormattingMarks: false,
    smartTypography: true,
    darkMode: false,
    ribbonCollapsed: false,
    showThumbnails: false,
    trackChanges: false,
    recentFonts: ['DM Sans', 'Lora', 'Plus Jakarta Sans'],
    language: 'en-US',
    customDictionary: ['Folio', 'OOXML', 'ProseMirror', 'Tiptap'],
    ignoredWords: [],
  };
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<EditorPreferences>;
    return {
      activeTab: parsed.activeTab || 'home',
      zoom: typeof parsed.zoom === 'number' && parsed.zoom >= 0.5 && parsed.zoom <= 2 ? parsed.zoom : 1,
      viewMode: parsed.viewMode === 'web' ? 'web' : 'page',
      spellCheckEnabled: typeof parsed.spellCheckEnabled === 'boolean' ? parsed.spellCheckEnabled : true,
      showRuler: typeof parsed.showRuler === 'boolean' ? parsed.showRuler : true,
      showFormattingMarks: Boolean(parsed.showFormattingMarks),
      smartTypography: typeof parsed.smartTypography === 'boolean' ? parsed.smartTypography : true,
      darkMode: Boolean(parsed.darkMode),
      ribbonCollapsed: Boolean(parsed.ribbonCollapsed),
      showThumbnails: Boolean(parsed.showThumbnails),
      trackChanges: Boolean(parsed.trackChanges),
      recentFonts: Array.isArray(parsed.recentFonts) ? parsed.recentFonts : fallback.recentFonts,
      language: typeof parsed.language === 'string' ? parsed.language : 'en-US',
      customDictionary: Array.isArray(parsed.customDictionary)
        ? parsed.customDictionary
        : fallback.customDictionary,
      ignoredWords: Array.isArray(parsed.ignoredWords) ? parsed.ignoredWords : [],
    };
  } catch {
    return fallback;
  }
}

export function savePreferences(prefs: EditorPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Non-fatal
  }
}

function countSyllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
  if (cleaned.length <= 3) return 1;
  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

export function computeDocumentStats(plainText: string, proseHeightPx = 0): DocumentStats {
  const normalized = plainText.replace(/\u200B/g, '');
  const trimmed = normalized.trim();
  const wordList = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const words = wordList.length;
  const characters = normalized.replace(/\n/g, '').length;
  const charactersNoSpaces = normalized.replace(/\s+/g, '').length;
  const paragraphs = trimmed
    ? normalized.split(/\n+/).filter((line) => line.trim().length > 0).length
    : 0;
  const sentences = trimmed
    ? Math.max(1, normalized.split(/[.!?]+/).filter((s) => s.trim().length > 0).length)
    : 0;
  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 225)) : 0;
  const speakingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 140)) : 0;

  let readingGrade = '—';
  if (words >= 20 && sentences > 0) {
    const syllables = wordList.reduce((acc, w) => acc + countSyllables(w), 0);
    const grade = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
    const clamped = Math.max(1, Math.min(16, Math.round(grade)));
    readingGrade = clamped >= 13 ? 'College' : `Grade ${clamped}`;
  }

  const pagesByHeight = proseHeightPx > 0 ? Math.ceil(proseHeightPx / 960) : 1;
  const pagesByWords = words > 0 ? Math.ceil(words / 420) : 1;
  const estimatedPages = Math.max(1, pagesByHeight, pagesByWords);

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingMinutes,
    speakingMinutes,
    readingGrade,
    estimatedPages,
  };
}

export function formatSavedTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return 'just now';
  }
}

export function formatDateTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return 'recent';
  }
}
