import { createContext, use, useCallback, useEffect, useState } from 'react';

const SUCCESS_DURATION_MS = 4000;

const ToastContext = createContext(null);

// showToast({ title, message, isError }), or showToast(null) to close it.
export const useToast = () => use(ToastContext);

function Toast({ toast, onClose }) {
  const { title, message, isError } = toast;

  // Errors stay until the user closes them.
  useEffect(() => {
    if (toast.isError) return undefined;
    const timer = setTimeout(onClose, SUCCESS_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div className="flex items-start gap-3 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
      <span
        className={`mt-1.5 size-2 shrink-0 rounded-full ${isError ? 'bg-red-400' : 'bg-emerald-400'}`}
      />
      <div className="mr-auto">
        <p className="font-medium">{title}</p>
        {message && <p className="text-slate-300">{message}</p>}
      </div>
      <button type="button" aria-label="Mbyll" onClick={onClose} className="text-slate-400 hover:text-white">
        ✕
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  return (
    <ToastContext value={setToast}>
      {children}
      <div role="status" className="fixed right-4 bottom-4 left-4 z-30 sm:left-auto sm:w-96">
        {toast && <Toast toast={toast} onClose={closeToast} />}
      </div>
    </ToastContext>
  );
}
