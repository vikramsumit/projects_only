import { X } from 'lucide-react';

interface ToastProps {
  message: string;
  tone?: 'success' | 'error' | 'info';
  onClose: () => void;
}

export function Toast({ message, tone = 'info', onClose }: ToastProps) {
  const toneClass =
    tone === 'success' ? 'border-positive text-positive' : tone === 'error' ? 'border-negative text-negative' : 'border-accent text-text';
  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 flex max-w-sm items-start gap-3 rounded-md border bg-panel px-4 py-3 text-sm shadow-ledger ${toneClass}`}
    >
      <span>{message}</span>
      <button className="mt-0.5 text-muted hover:text-text" type="button" onClick={onClose} aria-label="Dismiss notification">
        <X size={15} aria-hidden />
      </button>
    </div>
  );
}
