import { useEffect, useRef } from 'react';

// Escape does the same as the safe button.
export default function ConfirmDialog({ title, text, safeLabel, dangerLabel, onSafe, onDanger }) {
  const dialogRef = useRef(null);

  useEffect(() => dialogRef.current.showModal(), []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onClose={onSafe}
      className="m-auto w-96 max-w-[calc(100%-2rem)] rounded-xl p-5 text-slate-900 shadow-lg backdrop:bg-[rgb(15_23_42/0.4)]"
    >
      <h2 id="confirm-title" className="font-semibold">
        {title}
      </h2>
      <p id="confirm-text" className="mt-1 text-sm text-slate-600">
        {text}
      </p>
      <div className="mt-5 flex justify-end gap-3 text-sm">
        <button
          type="button"
          onClick={() => dialogRef.current.close()}
          className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50"
        >
          {safeLabel}
        </button>
        <button
          type="button"
          onClick={onDanger}
          className="rounded-lg bg-red-600 px-3 py-1.5 font-medium text-white hover:bg-red-700"
        >
          {dangerLabel}
        </button>
      </div>
    </dialog>
  );
}
