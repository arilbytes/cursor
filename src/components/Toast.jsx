import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const notify = useCallback((next) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), type: next.type || 'success', message: next.message });
    timer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <div
          className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-6"
          role="status"
          aria-live="polite"
        >
          <div className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-card ${toast.type === 'error' ? 'bg-red-700' : 'bg-navy'}`}>
            {toast.type === 'error' ? <CircleAlert size={18} /> : <CheckCircle2 size={18} />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error('useToast must be used within ToastProvider');
  return notify;
}
