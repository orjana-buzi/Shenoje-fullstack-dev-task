import { useEffect, useRef } from 'react';
import { useDeleteNote, useRestoreNote } from '../api/hooks.js';
import { formatDate } from '../lib/format.js';

// One double click or a held Enter must not do two things.
const isDoubleClick = (event) => event.detail > 1;
const ignoreHeldEnter = (event) => {
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
};

export default function TrashItem({ note, isConfirming, onConfirmingChange }) {
  const restoreNote = useRestoreNote(note.id);
  const deleteNote = useDeleteNote(note.id);
  const deleteButtonRef = useRef(null);

  const isBusy = restoreNote.isPending || deleteNote.isPending;
  const titleId = `trash-note-${note.id}`;

  // Escape or a click anywhere else cancels the delete.
  useEffect(() => {
    if (!isConfirming) return undefined;

    const cancelOnEscape = ({ key }) => key === 'Escape' && onConfirmingChange(false);
    const cancelOnClickOutside = ({ target }) =>
      !deleteButtonRef.current.contains(target) && onConfirmingChange(false);

    document.addEventListener('keydown', cancelOnEscape);
    document.addEventListener('pointerdown', cancelOnClickOutside);
    return () => {
      document.removeEventListener('keydown', cancelOnEscape);
      document.removeEventListener('pointerdown', cancelOnClickOutside);
    };
  }, [isConfirming, onConfirmingChange]);

  const handleRestore = (event) => {
    if (!isDoubleClick(event)) restoreNote.mutate();
  };

  const handleDelete = (event) => {
    if (isDoubleClick(event)) return;

    onConfirmingChange(!isConfirming);
    if (isConfirming) deleteNote.mutate();
  };

  return (
    <li
      className={`flex flex-wrap items-center gap-3 px-6 py-3 sm:flex-nowrap ${isConfirming ? 'bg-red-50/50' : ''}`}
    >
      <div className="mr-auto wrap-anywhere">
        <p id={titleId} className="font-medium">
          {note.title}
        </p>
        <p className="text-xs text-slate-500">Hedhur në kosh më {formatDate(note.trashedAt)}</p>
      </div>
      <div className="flex shrink-0 gap-3">
        <button
          type="button"
          aria-describedby={titleId}
          onClick={handleRestore}
          disabled={isBusy}
          className="rounded-md border border-slate-200 bg-white px-3 py-1 hover:bg-slate-50 disabled:opacity-50"
        >
          Rikthe
        </button>
        <button
          ref={deleteButtonRef}
          type="button"
          aria-describedby={titleId}
          onClick={handleDelete}
          onKeyDown={ignoreHeldEnter}
          disabled={isBusy}
          className={`w-40 rounded-md py-1 disabled:opacity-50 ${isConfirming ? 'bg-red-600 font-medium text-white' : 'text-red-600 hover:bg-red-50'}`}
        >
          {isConfirming ? 'Konfirmo fshirjen' : 'Fshi përgjithmonë'}
        </button>
      </div>
    </li>
  );
}
