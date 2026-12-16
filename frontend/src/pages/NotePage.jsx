import { useParams } from 'react-router';
import { useNote } from '../api/hooks.js';
import ErrorState from '../components/ErrorState.jsx';
import NoteEditor from '../components/NoteEditor.jsx';
import NoteHeader from '../components/NoteHeader.jsx';
import NoteReader from '../components/NoteReader.jsx';
import Skeleton from '../components/Skeleton.jsx';

export default function NotePage() {
  const { noteId } = useParams();
  const { data: note, error, refetch } = useNote(noteId);

  // Keep the editor open on an error, so typed text isn't lost.
  if (note?.isOwner) return <NoteEditor key={note.id} note={note} />;
  if (note && !error) return <NoteReader note={note} />;

  return (
    <>
      <NoteHeader backTo="/notes" backLabel="Shënimet e mia" />
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : <Skeleton />}
    </>
  );
}
