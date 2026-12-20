import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Lock,
  Mail,
  Play,
  Plus,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type { HeadingOutlineItem } from '../lib/editorActions';
import type { FolioDocument, MailMergeRecipient } from '../types/editor';
import { ShareFilePanel } from './ShareFilePanel';

function DialogShell({
  open,
  title,
  maxWidth = 'max-w-lg',
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  maxWidth?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-xl bg-white dark:bg-[#1E2129] border border-[#D9DDE3] dark:border-[#2A2F3A] shadow-2xl animate-pop-in`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D9DDE3] dark:border-[#2A2F3A] shrink-0">
          <h2 className="text-[15px] font-semibold text-[#8B0000] dark:text-[#FCA5A5]">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="w-8 h-8 -mr-1.5 rounded-md inline-flex items-center justify-center text-[#666666] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2F3A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1 text-[#252525] dark:text-[#ECEEF2]">{children}</div>
      </div>
    </div>
  );
}

/* 1. Share Modal */
export function ShareModal({
  open,
  doc,
  getBodyHtml,
  onClose,
  onNotify,
}: {
  open: boolean;
  doc: FolioDocument;
  getBodyHtml: () => string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Can edit');
  const [people, setPeople] = useState([
    { email: 'peer.reviewer@university.edu', role: 'Can comment' },
  ]);
  const [copied, setCopied] = useState(false);

  return (
    <DialogShell open={open} title={`Share “${doc.title}”`} maxWidth="max-w-lg" onClose={onClose}>
      <div className="space-y-5">
        <ShareFilePanel
          doc={doc}
          getBodyHtml={getBodyHtml}
          onNotify={onNotify}
        />

        <div className="pt-4 border-t border-[#D9DDE3] dark:border-[#2A2F3A] space-y-3">
          <div className="text-[12px] font-semibold text-[#666666] dark:text-[#9AA3B2] uppercase tracking-wider">
            Collaborators &amp; Link
          </div>
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Name or email address…"
            className="flex-1 h-9 px-3 rounded border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A] text-[13px]"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-9 px-2 rounded border border-[#D9DDE3] dark:border-[#2A2F3A] bg-white dark:bg-[#14161A] text-[12px]"
          >
            <option>Can edit</option>
            <option>Can comment</option>
            <option>Can view</option>
          </select>
        </div>

        <button
          type="button"
          disabled={!email.trim()}
          onClick={() => {
            setPeople((prev) => [{ email: email.trim(), role }, ...prev]);
            setEmail('');
            onNotify('Invitation recorded locally');
          }}
          className="w-full h-9 rounded bg-[#1565C0] hover:bg-[#2878C7] text-white text-[13px] font-medium disabled:opacity-40 inline-flex items-center justify-center gap-2"
        >
          <Users className="w-4 h-4" />
          Send Invite
        </button>

        <div className="space-y-1.5">
          {people.map((p, idx) => (
            <div
              key={`${p.email}-${idx}`}
              className="flex items-center justify-between px-3 py-2 rounded bg-[#EAF3FC] dark:bg-[#162235] text-[12.5px]"
            >
              <span className="font-medium text-[#0D3B66] dark:text-[#93C5FD] truncate">{p.email}</span>
              <span className="text-[#666666] dark:text-[#9AA3B2] shrink-0 ml-2">{p.role}</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#D9DDE3] dark:border-[#2A2F3A] flex justify-end">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              setCopied(true);
              onNotify('Link copied to clipboard');
              setTimeout(() => setCopied(false), 1800);
            }}
            className="h-9 px-4 rounded bg-[#8B0000] hover:bg-[#A61919] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link Copied' : 'Copy Link'}
          </button>
        </div>
        </div>
      </div>
    </DialogShell>
  );
}

/* 2. Restrict Editing Modal */
export function RestrictEditingModal({
  open,
  restricted,
  onToggleRestricted,
  onClose,
}: {
  open: boolean;
  restricted: boolean;
  onToggleRestricted: (val: boolean) => void;
  onClose: () => void;
}) {
  return (
    <DialogShell open={open} title="Restrict Editing & Protection" maxWidth="max-w-sm" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[13px] text-[#666666] dark:text-[#9AA3B2] leading-relaxed">
          Protect this document from accidental modifications by locking the canvas into read-only review mode. Comments and navigation remain active.
        </p>
        <div className={`p-3 rounded-lg border flex items-center gap-3 ${restricted ? 'bg-[#FBEAEA] border-[#8B0000]/40 text-[#8B0000]' : 'bg-[#EAF3FC] border-[#1565C0]/30 text-[#0D3B66]'}`}>
          {restricted ? <Lock className="w-5 h-5 shrink-0" /> : <Unlock className="w-5 h-5 shrink-0" />}
          <span className="text-[13px] font-semibold">
            {restricted ? 'Document is currently Read-Only' : 'Full editing is currently enabled'}
          </span>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 px-3 rounded text-[13px] hover:bg-[#F3F4F6]">
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleRestricted(!restricted);
              onClose();
            }}
            className="h-9 px-4 rounded bg-[#8B0000] hover:bg-[#A61919] text-white text-[13px] font-medium"
          >
            {restricted ? 'Stop Protection' : 'Start Protection'}
          </button>
        </div>
      </div>
    </DialogShell>
  );
}

/* 3. Mail Merge Modal */
export function MailMergeModal({
  open,
  recipients,
  previewIndex,
  onChangeRecipients,
  onSetPreviewIndex,
  onInsertField,
  onGenerateMerged,
  onClose,
}: {
  open: boolean;
  recipients: MailMergeRecipient[];
  previewIndex: number | null;
  onChangeRecipients: (next: MailMergeRecipient[]) => void;
  onSetPreviewIndex: (idx: number | null) => void;
  onInsertField: (field: string) => void;
  onGenerateMerged: (recipient: MailMergeRecipient) => void;
  onClose: () => void;
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');

  return (
    <DialogShell open={open} title="Mail Merge & Recipient Manager" maxWidth="max-w-2xl" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-[#D9DDE3] dark:border-[#2A2F3A]">
          <span className="text-[12px] text-[#666666] mr-1">Insert field:</span>
          {['FirstName', 'LastName', 'Company', 'Title', 'City', 'Email'].map((fld) => (
            <button
              key={fld}
              type="button"
              onClick={() => onInsertField(fld)}
              className="h-7 px-2 rounded bg-[#EAF3FC] text-[#0D3B66] border border-[#1565C0]/30 text-[11.5px] font-mono hover:bg-[#DCEBFA]"
            >
              «{fld}»
            </button>
          ))}
        </div>

        {/* Add Recipient */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First" className="h-8 px-2 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]" />
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last" className="h-8 px-2 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]" />
          <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" className="h-8 px-2 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="h-8 px-2 text-[12px] rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A]" />
          <button
            type="button"
            disabled={!firstName.trim()}
            onClick={() => {
              onChangeRecipients([
                ...recipients,
                {
                  id: `rcp-${Date.now()}`,
                  firstName: firstName.trim(),
                  lastName: lastName.trim(),
                  company: company.trim() || 'Organization',
                  title: 'Recipient',
                  city: city.trim(),
                  email: email.trim() || `${firstName.toLowerCase()}@example.com`,
                },
              ]);
              setFirstName('');
              setLastName('');
              setCompany('');
              setCity('');
              setEmail('');
            }}
            className="h-8 px-2 rounded bg-[#1565C0] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1 disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        <div className="border border-[#D9DDE3] dark:border-[#2A2F3A] rounded-lg overflow-hidden">
          <table className="w-full text-[12px]">
            <thead className="bg-[#F3F4F6] dark:bg-[#14161A] text-left text-[#666666]">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Company</th>
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9DDE3] dark:divide-[#2A2F3A]">
              {recipients.map((r, idx) => (
                <tr key={r.id} className={previewIndex === idx ? 'bg-[#FFF4CC]/60' : ''}>
                  <td className="px-3 py-2 font-medium">{r.firstName} {r.lastName}</td>
                  <td className="px-3 py-2">{r.company}</td>
                  <td className="px-3 py-2">{r.city}</td>
                  <td className="px-3 py-2 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSetPreviewIndex(previewIndex === idx ? null : idx)}
                      className="text-[#1565C0] font-medium hover:underline"
                    >
                      {previewIndex === idx ? 'Clear' : 'Preview'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onGenerateMerged(r);
                        onClose();
                      }}
                      className="text-[#8B0000] font-medium hover:underline inline-flex items-center gap-0.5"
                    >
                      <Mail className="w-3 h-3" />
                      Merge
                    </button>
                    <button
                      type="button"
                      aria-label="Remove recipient"
                      onClick={() => onChangeRecipients(recipients.filter((x) => x.id !== r.id))}
                      className="text-[#666666] hover:text-[#8B0000]"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DialogShell>
  );
}

/* 4. Go To Modal */
export function GoToModal({
  open,
  pageCount,
  headings,
  onJumpPage,
  onJumpHeading,
  onClose,
}: {
  open: boolean;
  pageCount: number;
  headings: HeadingOutlineItem[];
  onJumpPage: (page: number) => void;
  onJumpHeading: (pos: number) => void;
  onClose: () => void;
}) {
  const [pageNum, setPageNum] = useState(1);

  return (
    <DialogShell open={open} title="Go To Page or Heading" maxWidth="max-w-sm" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-[12px] text-[#666666] mb-1">Page number (1–{pageCount})</label>
            <input
              type="number"
              min={1}
              max={pageCount}
              value={pageNum}
              onChange={(e) => setPageNum(Math.min(pageCount, Math.max(1, Number(e.target.value) || 1)))}
              className="w-full h-9 px-3 rounded border border-[#D9DDE3] bg-[#F8F9FB] dark:bg-[#14161A] font-mono text-[13px]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onJumpPage(pageNum);
              onClose();
            }}
            className="h-9 px-4 rounded bg-[#8B0000] text-white text-[13px] font-medium"
          >
            Go
          </button>
        </div>

        {headings.length > 0 && (
          <div className="pt-3 border-t border-[#D9DDE3] dark:border-[#2A2F3A] space-y-1 max-h-48 overflow-y-auto">
            <div className="text-[11px] uppercase tracking-wider text-[#666666] mb-1">Headings</div>
            {headings.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  onJumpHeading(h.pos);
                  onClose();
                }}
                style={{ paddingLeft: `${8 + (h.level - 1) * 12}px` }}
                className="w-full text-left py-1.5 pr-2 rounded text-[12.5px] hover:bg-[#EAF3FC] hover:text-[#1565C0] truncate"
              >
                {h.text}
              </button>
            ))}
          </div>
        )}
      </div>
    </DialogShell>
  );
}

/* 5. Macros Modal */
export function MacrosModal({
  open,
  onRunMacro,
  onClose,
}: {
  open: boolean;
  onRunMacro: (macroId: string) => void;
  onClose: () => void;
}) {
  const macros = [
    { id: 'format-academic', name: 'Format Academic Manuscript', desc: 'Set serif typography, 1.5 line spacing, and clean justified prose.' },
    { id: 'insert-signature', name: 'Insert Formal Signature Block', desc: 'Appends date stamp, closing salutation, and author sign-off.' },
    { id: 'insert-exec-summary', name: 'Insert Executive Summary Callout', desc: 'Inserts a highlighted summary callout block at the top.' },
    { id: 'clean-whitespace', name: 'Normalize Spacing & Clean Marks', desc: 'Applies clean paragraph line spacing across current selection.' },
  ];

  return (
    <DialogShell open={open} title="Macros & Automation" maxWidth="max-w-md" onClose={onClose}>
      <div className="space-y-2">
        {macros.map((m) => (
          <div
            key={m.id}
            className="p-3 rounded-lg border border-[#D9DDE3] dark:border-[#2A2F3A] bg-[#F8F9FB] dark:bg-[#14161A] flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[13px] font-semibold">{m.name}</div>
              <div className="text-[11.5px] text-[#666666] dark:text-[#9AA3B2]">{m.desc}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                onRunMacro(m.id);
                onClose();
              }}
              className="h-8 px-3 rounded bg-[#1565C0] hover:bg-[#2878C7] text-white text-[12px] font-medium inline-flex items-center gap-1 shrink-0"
            >
              <Play className="w-3 h-3" />
              Run
            </button>
          </div>
        ))}
      </div>
    </DialogShell>
  );
}

/* 6. About Word Modal */
export function AboutWordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <DialogShell open={open} title="About Word" maxWidth="max-w-sm" onClose={onClose}>
      <div className="space-y-3 text-center py-2">
        <div className="w-14 h-14 mx-auto rounded-lg bg-[#8B0000] text-white text-[28px] font-extrabold flex items-center justify-center shadow-md">
          W
        </div>
        <h3 className="text-[18px] font-bold text-[#252525] dark:text-white">Word Processor Studio</h3>
        <p className="text-[12.5px] text-[#666666] dark:text-[#9AA3B2]">
          Desktop-class rich document editing, full 11-tab ribbon, A4 pagination, freehand ink overlay, citations, mail merge, and offline-first local storage.
        </p>
        <div className="pt-2 border-t border-[#D9DDE3] dark:border-[#2A2F3A] text-[11px] font-mono text-[#666666]">
          Edition 2026 · Local IndexedDB Engine
        </div>
      </div>
    </DialogShell>
  );
}
