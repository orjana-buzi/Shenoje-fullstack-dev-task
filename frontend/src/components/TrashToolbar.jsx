import ConfirmDeleteButton from './ConfirmDeleteButton.jsx';

export default function TrashToolbar({
  selectedCount,
  totalCount,
  onSelectAll,
  onRestore,
  onDelete,
  isConfirming,
  onConfirmingChange,
  isDisabled,
}) {
  const isAllSelected = selectedCount === totalCount;

  return (
    <div
      className={`grid min-h-13 grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-200 px-6 py-2.5 text-sm sm:flex ${isConfirming ? 'bg-red-50/50' : ''}`}
    >
      <div className="flex flex-wrap items-center gap-x-3 sm:mr-auto">
        <label className="flex items-center gap-3">
          <input
            ref={(checkbox) => {
              if (checkbox) checkbox.indeterminate = selectedCount > 0 && !isAllSelected;
            }}
            type="checkbox"
            checked={isAllSelected}
            onChange={(event) => onSelectAll(event.target.checked)}
            disabled={isDisabled}
            className="size-4 accent-brand-600"
          />
          Zgjidh të gjitha
        </label>
        {selectedCount > 0 && <p className="text-slate-500">Të zgjedhura: {selectedCount}</p>}
      </div>
      {selectedCount > 0 && (
        <div role="group" aria-label="Shënimet e zgjedhura" className="contents">
          <button
            type="button"
            onClick={onRestore}
            disabled={isDisabled}
            className="rounded-md border border-slate-200 bg-white px-3 py-1 hover:bg-slate-50 disabled:opacity-50"
          >
            Rikthe
          </button>
          <ConfirmDeleteButton
            isConfirming={isConfirming}
            onConfirmingChange={onConfirmingChange}
            onDelete={onDelete}
            disabled={isDisabled}
          />
        </div>
      )}
    </div>
  );
}
