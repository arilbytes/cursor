import { useEffect, useId, useRef, useState } from 'react';

export function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  requireText = '',
  busy = false,
  onConfirm,
  onClose,
}) {
  const titleId = useId();
  const inputRef = useRef(null);
  const cancelRef = useRef(null);
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (!open) {
      setTyped('');
      return undefined;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      if (requireText) inputRef.current?.focus();
      else cancelRef.current?.focus();
    }, 20);
    const onKey = (event) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, requireText, busy, onClose]);

  if (!open) return null;

  const confirmed = !requireText || typed === requireText;
  const confirmClass = tone === 'danger'
    ? 'bg-red-700 text-white disabled:bg-red-300'
    : 'bg-primary text-white disabled:bg-accent';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy/55 p-4 sm:items-center"
      onClick={() => { if (!busy) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-card"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="text-lg font-semibold text-navy">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
        {requireText && (
          <label className="mt-4 block text-sm font-medium text-navy">
            Type {requireText} to continue
            <input
              ref={inputRef}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              className="mt-1.5 h-12 w-full rounded-xl border border-line px-3 text-base outline-none focus:border-primary focus:ring-4 focus:ring-tint"
              autoComplete="off"
            />
          </label>
        )}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={busy}
            className="h-12 rounded-xl border border-line bg-white text-sm font-semibold text-navy disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!confirmed || busy}
            onClick={onConfirm}
            className={`h-12 rounded-xl text-sm font-semibold disabled:opacity-70 ${confirmClass}`}
          >
            {busy ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
