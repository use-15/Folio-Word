import type { FolioDocument } from '../types/editor';
import {
  buildShareFile,
  downloadFile,
  type ShareableFormat,
} from './exporters';

export type ShareTarget = 'native' | 'whatsapp' | 'imo' | 'messenger';

export interface ShareResult {
  status: 'shared' | 'downloaded' | 'cancelled' | 'error';
  filename?: string;
  target: ShareTarget;
  fallbackUrl?: string;
  fallbackLabel?: string;
  message: string;
}

const TARGET_META: Record<
  Exclude<ShareTarget, 'native'>,
  { label: string; url: (docTitle: string, filename: string) => string }
> = {
  whatsapp: {
    label: 'Open WhatsApp',
    url: (docTitle, filename) =>
      `https://wa.me/?text=${encodeURIComponent(
        `Sharing "${docTitle}" (${filename}). Please attach the downloaded file.`,
      )}`,
  },
  imo: {
    label: 'Open imo',
    url: () => 'https://imo.im/',
  },
  messenger: {
    label: 'Open Messenger',
    url: () => 'https://www.messenger.com/',
  },
};

export function supportsNativeFileShare(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  );
}

/**
 * Generates a real File (DOCX, PDF, HTML, or MD) for the currently open document
 * and shares it directly via the OS native share sheet (Android/iOS/Edge/PWA:
 * WhatsApp, imo, Messenger, etc.). If the browser cannot attach files directly,
 * downloads the file immediately and returns a direct link to open the chosen app.
 */
export async function shareDocumentFile({
  doc,
  format,
  target,
  bodyHtml,
}: {
  doc: FolioDocument;
  format: ShareableFormat;
  target: ShareTarget;
  bodyHtml: string;
}): Promise<ShareResult> {
  let file: File;
  try {
    file = await buildShareFile(doc, format, bodyHtml);
  } catch {
    return {
      status: 'error',
      target,
      message: `Could not generate the .${format} file. Please try again.`,
    };
  }

  // Try native Web Share API Level 2 with the actual File attached
  if (supportsNativeFileShare()) {
    const shareData: ShareData = {
      files: [file],
      title: doc.title || 'Document',
      text: `${doc.title || 'Document'} (${format.toUpperCase()})`,
    };
    let canShare = false;
    try {
      canShare = navigator.canShare(shareData);
    } catch {
      canShare = false;
    }

    if (canShare) {
      try {
        await navigator.share(shareData);
        return {
          status: 'shared',
          filename: file.name,
          target,
          message: `Shared ${file.name}.`,
        };
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return {
            status: 'cancelled',
            filename: file.name,
            target,
            message: 'Share cancelled.',
          };
        }
        // Fall through to download fallback if native share fails (e.g. iframe policy)
      }
    }
  }

  // Reliable cross-browser fallback: save the file right now so the user can attach it
  downloadFile(file);

  if (target !== 'native') {
    const meta = TARGET_META[target];
    return {
      status: 'downloaded',
      filename: file.name,
      target,
      fallbackUrl: meta.url(doc.title || 'Document', file.name),
      fallbackLabel: meta.label,
      message: `${file.name} downloaded. On desktop browsers, open ${
        target === 'whatsapp' ? 'WhatsApp' : target === 'messenger' ? 'Messenger' : 'imo'
      } and attach it from your Downloads folder.`,
    };
  }

  return {
    status: 'downloaded',
    filename: file.name,
    target,
    message: `${file.name} downloaded. Attach it directly in WhatsApp, imo, or Messenger.`,
  };
}
