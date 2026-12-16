import { useOwnNotes } from '../api/hooks.js';
import EmptyState from '../components/EmptyState.jsx';
import NoteList from '../components/NoteList.jsx';

export default function NotesPage() {
  return (
    <NoteList
      title="Shënimet e mia"
      notesQuery={useOwnNotes()}
      emptyState={
        <EmptyState title="Nuk keni asnjë shënim" description="Shënimet nga takimet tuaja shfaqen këtu." />
      }
    />
  );
}
