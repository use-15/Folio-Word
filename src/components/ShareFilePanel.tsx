import { useState } from 'react';
import {
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Loader2,
  MessageCircle,
  Send,
  Share2,
} from 'lucide-react';
import type { FolioDocument } from '../types/editor';
import {
  buildShareFile,
  downloadFile,
  safeFilename,
  type ShareableFormat,
} from '../lib/exporters';
import {
  shareDocumentFile,
  supportsNativeFileShare,
  type ShareResult,
  type ShareTarget,
} from '../lib/shareFile';

const FORMAT_OPTIONS: Array<{
  id: ShareableFormat;
  label: string;
  ext: string;
  desc: string;
}> = [
  { id: 'docx', label: 'Word', ext: '.docx', desc: 'Editable doc' },
  { id: 'pdf', label: 'PDF', ext: '.pdf', desc: 'Print-ready' },
  { id: 'html', label: 'HTML', ext: '.html', desc: 'Web page' },
  { id: 'md', label: 'Markdown', ext: '.md', desc: 'Plain markup' },
];

interface ShareFilePanelProps {
  doc: FolioDocument;
  getBodyHtml: () => string;
  onNotify: (msg: string) => void;
  compact?: boolean;
}

export function ShareFilePanel({
  doc,
  getBodyHtml,
  onNotify,
  compact = false,
}: ShareFilePanelProps) {
  const [format, setFormat] = useState<ShareableFormat>('pdf');
  const [busyTarget, setBusyTarget] = useState<ShareTarget | 'download' | null>(null);
  const [lastResult, setLastResult] = useState<ShareResult | null>(null);

  const canNativeShare = supportsNativeFileShare();
  const previewName = safeFilename(doc.title, format);

  const handleShare = async (target: ShareTarget) => {
    setBusyTarget(target);
    setLastResult(null);
    const result = await shareDocumentFile({
      doc,
      format,
      target,
      bodyHtml: getBodyHtml(),
    });
    setBusyTarget(null);

    if (result.status === 'cancelled') return;
    setLastResult(result);
    onNotify(result.message);
  };

  const handleDownloadOnly = async () => {
    setBusyTarget('download');
    try {
      const file = await buildShareFile(doc, format, getBodyHtml());
      downloadFile(file);
      const msg = `Downloaded ${file.name}`;
      setLastResult({ status: 'downloaded', filename: file.name, target: 'native', message: msg });
      onNotify(msg);
    } catch {
      onNotify(`Could not export .${format} file.`);
    } finally {
      setBusyTarget(null);
    }
  };

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[12.5px] font-semibold text-[#252525] dark:text-[#ECEEF2]">
            Share Open File
          </div>
          <div className="text-[11.5px] text-[#666666] dark:text-[#9AA3B2] truncate max-w-[260px]">
            {previewName}
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-[4px] bg-[#FFF4CC] dark:bg-[#3A2E05] border border-[#FFC107]/70 text-[10.5px] font-semibold text-[#252525] dark:text-[#FDE68A] shrink-0">
          {format.toUpperCase()}
        </span>
      </div>

      {/* Format Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="File format to share">
        {FORMAT_OPTIONS.map((opt) => {
          const active = format === opt.id;
          const Icon = opt.id === 'html' ? FileCode2 : FileText;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setFormat(opt.id);
                setLastResult(null);
              }}
              className={`px-2.5 py-2 rounded-[5px] border text-left transition-colors ${
                active
                  ? 'border-[#8B0000] bg-[#FBEAEA] dark:bg-[#3A1919] text-[#8B0000] dark:text-[#FCA5A5]'
                  : 'border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FA] dark:bg-[#14161A] text-[#252525] dark:text-[#ECEEF2] hover:border-[#1565C0]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{opt.label}</span>
              </div>
              <div className="text-[10.5px] opacity-75 mt-0.5">{opt.ext} · {opt.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Primary System Share button (opens Android/iOS share sheet with WhatsApp, imo, Messenger) */}
      <button
        type="button"
        disabled={busyTarget !== null}
        onClick={() => handleShare('native')}
        className="w-full h-10 px-4 rounded-[5px] bg-[#8B0000] hover:bg-[#A61919] disabled:opacity-60 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
      >
        {busyTarget === 'native' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        {canNativeShare
          ? `Share ${format.toUpperCase()} File (WhatsApp, imo, Messenger…)`
          : `Download & Share ${format.toUpperCase()} File`}
      </button>

      {/* Quick App Targets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          disabled={busyTarget !== null}
          onClick={() => handleShare('whatsapp')}
          className="h-9 px-2.5 rounded-[5px] bg-[#128C7E] hover:bg-[#0E7266] disabled:opacity-60 text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          {busyTarget === 'whatsapp' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <MessageCircle className="w-3.5 h-3.5" />
          )}
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          disabled={busyTarget !== null}
          onClick={() => handleShare('imo')}
          className="h-9 px-2.5 rounded-[5px] bg-[#1565C0] hover:bg-[#2878C7] disabled:opacity-60 text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          {busyTarget === 'imo' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          <span>imo</span>
        </button>

        <button
          type="button"
          disabled={busyTarget !== null}
          onClick={() => handleShare('messenger')}
          className="h-9 px-2.5 rounded-[5px] bg-[#0D3B66] hover:bg-[#1565C0] disabled:opacity-60 text-white text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          {busyTarget === 'messenger' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <MessageCircle className="w-3.5 h-3.5" />
          )}
          <span>Messenger</span>
        </button>

        <button
          type="button"
          disabled={busyTarget !== null}
          onClick={handleDownloadOnly}
          className="h-9 px-2.5 rounded-[5px] border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#1E2129] hover:bg-[#F3F4F6] dark:hover:bg-[#262B36] disabled:opacity-60 text-[#252525] dark:text-[#ECEEF2] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          {busyTarget === 'download' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>Save</span>
        </button>
      </div>

      {/* Feedback & desktop direct app link */}
      {lastResult && lastResult.status !== 'cancelled' && (
        <div
          className={`p-3 rounded-[5px] text-[12px] leading-relaxed border ${
            lastResult.status === 'error'
              ? 'bg-[#FBEAEA] dark:bg-[#3A1919] border-[#8B0000]/30 text-[#8B0000] dark:text-[#FCA5A5]'
              : 'bg-[#EAF3FC] dark:bg-[#162235] border-[#1565C0]/25 text-[#0D3B66] dark:text-[#BFDBFE]'
          }`}
        >
          <p>{lastResult.message}</p>
          {lastResult.fallbackUrl && lastResult.fallbackLabel && (
            <a
              href={lastResult.fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 h-7 px-3 rounded-[4px] bg-[#1565C0] hover:bg-[#2878C7] text-white text-[11.5px] font-semibold transition-colors"
            >
              <span>{lastResult.fallbackLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
