import { useState } from 'react';
import { usePageTitle } from '../lib/usePageTitle.js';
import EmptyState from './EmptyState.jsx';
import ErrorState from './ErrorState.jsx';
import NoteCard from './NoteCard.jsx';
import PageHeader from './PageHeader.jsx';
import Skeleton from './Skeleton.jsx';

const filterByTitle = (notes, search) => {
  const term = search.trim().toLowerCase();
  return notes.filter(({ title }) => title.toLowerCase().includes(term));
};

function NoteCards({ notes, search, emptyState }) {
  if (notes.length === 0) return emptyState;

  const matches = filterByTitle(notes, search);
  if (matches.length === 0) {
    return <EmptyState title="Asnjë shënim nuk u gjet" description="Provoni një titull tjetër." />;
  }

  return (
    <ul className="grid gap-3 p-6 sm:grid-cols-2 xl:grid-cols-3">
      {matches.map((note) => (
        <li key={note.id}>
          <NoteCard note={note} />
        </li>
      ))}
    </ul>
  );
}

export default function NoteList({ title, notesQuery, emptyState }) {
  const [search, setSearch] = useState('');
  const { data: notes, error, refetch } = notesQuery;
  usePageTitle(title);

  return (
    <>
      <PageHeader title={title}>
        <input
          type="search"
          aria-label="Kërko sipas titullit"
          placeholder="Kërko sipas titullit…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-w-40 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-base sm:w-64 sm:flex-none pointer-fine:text-sm placeholder:text-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
        />
      </PageHeader>
      {/* Also above an already loaded list, when reloading it fails. */}
      {error && <ErrorState message={error.message} onRetry={refetch} />}
      {notes && <NoteCards notes={notes} search={search} emptyState={emptyState} />}
      {!notes && !error && <Skeleton />}
    </>
  );
}
