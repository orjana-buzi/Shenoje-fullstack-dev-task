import { useSharedNotes } from '../api/hooks.js';
import EmptyState from '../components/EmptyState.jsx';
import NoteList from '../components/NoteList.jsx';

export default function SharedPage() {
  return (
    <NoteList
      title="Të ndara me mua"
      notesQuery={useSharedNotes()}
      emptyState={
        <EmptyState
          title="Nuk ka shënime të ndara me ju"
          description="Shënimet që të tjerët ndajnë me ju shfaqen këtu."
        />
      }
    />
  );
}
