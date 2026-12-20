import { useEffect } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onCancel}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="relative w-full max-w-[380px] rounded-xl bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-xl p-5 animate-pop-in"
      >
        <h2 id="confirm-dialog-title" className="text-[16px] font-semibold text-[#141821] dark:text-[#e8ecf4]">
          {title}
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5c6475] dark:text-[#94a3b8]">
          {description}
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 px-3.5 rounded-lg text-[13px] font-medium text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f4f5f7] dark:hover:bg-[#1f2633] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-9 px-4 rounded-lg text-[13px] font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
