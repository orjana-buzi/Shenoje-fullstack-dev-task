import { createContext, use, useEffect, useState } from 'react';

const SUCCESS_DURATION_MS = 4000;

const ToastContext = createContext(null);

// showToast({ title, message, isError }), or showToast(null) to close it.
export const useToast = () => use(ToastContext).showToast;

function Toast({ toast, showToast }) {
  const { title, message, isError } = toast;

  // Errors stay until the user closes them.
  useEffect(() => {
    if (toast.isError) return undefined;
    const timer = setTimeout(() => showToast(null), SUCCESS_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, showToast]);

  return (
    <div className="flex items-start gap-3 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
      <span
        className={`mt-0.5 size-2 shrink-0 rounded-full ${isError ? 'bg-red-400' : 'bg-emerald-400'}`}
      />
      <div className="mr-auto">
        <p className="font-medium">{title}</p>
        {message && <p className="text-slate-300">{message}</p>}
      </div>
      <button
        type="button"
        aria-label="Mbyll"
        onClick={() => showToast(null)}
        className="-m-2 size-9 shrink-0 text-slate-400 hover:text-white"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastArea({ className = 'bottom-4' }) {
  const { toast, showToast } = use(ToastContext);

  return (
    <div role="status" className={`fixed right-4 left-4 z-30 sm:left-auto sm:w-96 ${className}`}>
      {toast && <Toast toast={toast} showToast={showToast} />}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toast, showToast] = useState(null);

  return (
    <ToastContext value={{ toast, showToast }}>
      {children}
      <ToastArea />
    </ToastContext>
  );
}
