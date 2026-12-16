import { useState } from 'react';
import { useTrashedNotes } from '../api/hooks.js';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Skeleton from '../components/Skeleton.jsx';
import TrashItem from '../components/TrashItem.jsx';

function TrashList({ notes }) {
  const [confirmingId, setConfirmingId] = useState(null);

  if (notes.length === 0) {
    return <EmptyState title="Koshi është bosh" description="Shënimet që hidhni në kosh shfaqen këtu." />;
  }

  return (
    <ul className="divide-y divide-slate-100 text-sm">
      {notes.map((note) => (
        <TrashItem
          key={note.id}
          note={note}
          isConfirming={note.id === confirmingId}
          onConfirmingChange={(isConfirming) => setConfirmingId(isConfirming ? note.id : null)}
        />
      ))}
    </ul>
  );
}

export default function TrashPage() {
  const { data: notes, error, refetch } = useTrashedNotes();

  return (
    <>
      <PageHeader
        title="Koshi"
        description="Shënimet në kosh nuk shihen nga askush, as nga ata me të cilët i keni ndarë."
      />
      {notes ? (
        <TrashList notes={notes} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <Skeleton />
      )}
    </>
  );
}
