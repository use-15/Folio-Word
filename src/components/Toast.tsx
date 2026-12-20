interface ToastProps {
  message: string | null;
  tone?: 'default' | 'error';
}

export function Toast({ message, tone = 'default' }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-16 md:bottom-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
    >
      <div
        className={`px-3.5 py-2 rounded-lg text-[12.5px] font-medium shadow-lg whitespace-nowrap animate-pop-in ${
          tone === 'error'
            ? 'bg-[#dc2626] text-white'
            : 'bg-[#141821] text-white'
        }`}
      >
        {message}
      </div>
    </div>
  );
}
