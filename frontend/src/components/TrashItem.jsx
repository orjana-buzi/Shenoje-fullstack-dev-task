import { useDeleteNote, useRestoreNote } from '../api/hooks.js';
import { formatDate } from '../lib/format.js';
import ConfirmDeleteButton from './ConfirmDeleteButton.jsx';

export default function TrashItem({
  note,
  isSelected,
  isAnySelected,
  onSelectedChange,
  isConfirming,
  onConfirmingChange,
  isDisabled,
}) {
  const restoreNote = useRestoreNote(note.id);
  const deleteNote = useDeleteNote(note.id);

  const isBusy = isDisabled || restoreNote.isPending || deleteNote.isPending;
  const titleId = `trash-note-${note.id}`;

  // The second click of a double click could land on the next note.
  const handleRestore = (event) => {
    if (event.detail <= 1) restoreNote.mutate();
  };

  return (
    <li
      className={`grid grid-cols-[1fr_auto] items-center gap-3 px-6 py-3 sm:flex ${isConfirming ? 'bg-red-50/50' : ''}`}
    >
      <label className="flex items-center gap-3 sm:mr-auto">
        <input
          type="checkbox"
          aria-labelledby={titleId}
          checked={isSelected}
          onChange={(event) => onSelectedChange(event.target.checked)}
          disabled={isBusy}
          className="size-4 shrink-0 accent-brand-600"
        />
        <span className="wrap-anywhere">
          <span id={titleId} className="block font-medium">
            {note.title}
          </span>
          <span className="block text-xs text-slate-500">Hedhur në kosh më {formatDate(note.trashedAt)}</span>
        </span>
      </label>
      {/* On a phone, the buttons above the list take over once something is selected. */}
      <div className={isAnySelected ? 'hidden sm:contents' : 'contents'}>
        <button
          type="button"
          aria-describedby={titleId}
          onClick={handleRestore}
          disabled={isBusy}
          className="rounded-md border border-slate-200 bg-white px-3 py-1 hover:bg-slate-50 disabled:opacity-50"
        >
          Rikthe
        </button>
        <ConfirmDeleteButton
          aria-describedby={titleId}
          isConfirming={isConfirming}
          onConfirmingChange={onConfirmingChange}
          onDelete={() => deleteNote.mutate()}
          disabled={isBusy}
        />
      </div>
    </li>
  );
}
