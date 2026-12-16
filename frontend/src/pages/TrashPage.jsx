import { useState } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import { useDeleteNotes, useIsBulkRunning, useRestoreNotes, useTrashedNotes } from '../api/hooks.js';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Skeleton from '../components/Skeleton.jsx';
import TrashItem from '../components/TrashItem.jsx';
import TrashToolbar from '../components/TrashToolbar.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';

const BULK = 'bulk';

function TrashList({ notes }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmingId, setConfirmingId] = useState(null); // A note id or BULK.
  const restoreNotes = useRestoreNotes();
  const deleteNotes = useDeleteNotes();
  const isBulkRunning = useIsBulkRunning();
  const isAnyChanging = useIsMutating() > 0;

  if (notes.length === 0) {
    return <EmptyState title="Koshi është bosh" description="Shënimet që hidhni në kosh shfaqen këtu." />;
  }

  const allIds = notes.map(({ id }) => id);
  // Notes that left the trash don't count.
  const selectedInTrash = allIds.filter((id) => selectedIds.includes(id));

  const select = (ids) => {
    setSelectedIds(ids);
    setConfirmingId(null);
  };
  const changeConfirming = (id) => (isConfirming) => setConfirmingId(isConfirming ? id : null);

  return (
    <>
      <TrashToolbar
        selectedCount={selectedInTrash.length}
        totalCount={notes.length}
        onSelectAll={(isSelected) => select(isSelected ? allIds : [])}
        onRestore={() => restoreNotes.mutate(selectedInTrash)}
        onDelete={() => deleteNotes.mutate(selectedInTrash)}
        isConfirming={confirmingId === BULK}
        onConfirmingChange={changeConfirming(BULK)}
        isDisabled={isAnyChanging}
      />
      <ul className="divide-y divide-slate-100 text-sm">
        {notes.map((note) => (
          <TrashItem
            key={note.id}
            note={note}
            isSelected={selectedInTrash.includes(note.id)}
            isAnySelected={selectedInTrash.length > 0}
            onSelectedChange={(isSelected) =>
              select(isSelected ? [...selectedInTrash, note.id] : selectedInTrash.filter((id) => id !== note.id))
            }
            isConfirming={confirmingId === note.id}
            onConfirmingChange={changeConfirming(note.id)}
            isDisabled={isBulkRunning}
          />
        ))}
      </ul>
    </>
  );
}

export default function TrashPage() {
  const { data: notes, error, refetch } = useTrashedNotes();
  usePageTitle('Koshi');

  return (
    <>
      <PageHeader
        title="Koshi"
        description="Shënimet në kosh nuk shihen nga askush, as nga ata me të cilët i keni ndarë."
      />
      {/* Also above an already loaded list, when reloading it fails. */}
      {error && <ErrorState message={error.message} onRetry={refetch} />}
      {notes && <TrashList notes={notes} />}
      {!notes && !error && <Skeleton />}
    </>
  );
}
