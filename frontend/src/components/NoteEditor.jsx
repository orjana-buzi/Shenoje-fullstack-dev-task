import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useSaveNote, useTrashNote } from '../api/hooks.js';
import { formatMeeting, formatTimeAgo } from '../lib/format.js';
import BodyField from './BodyField.jsx';
import FieldError from './FieldError.jsx';
import NoteHeader from './NoteHeader.jsx';

export default function NoteEditor({ note }) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const saveNote = useSaveNote(note.id);
  const trashNote = useTrashNote(note.id);
  const navigate = useNavigate();

  const isBusy = saveNote.isPending || trashNote.isPending;
  const fieldErrors = saveNote.error?.fieldErrors ?? {};

  const handleSave = (event) => {
    event.preventDefault();
    if (isBusy) return;

    saveNote.mutate({ title, body });
  };

  const handleTrash = () => {
    trashNote.mutate(undefined, { onSuccess: () => navigate('/notes', { replace: true }) });
  };

  return (
    <form onSubmit={handleSave}>
      <NoteHeader backTo="/notes" backLabel="Shënimet e mia">
        <button
          type="button"
          onClick={handleTrash}
          disabled={isBusy}
          className="rounded-lg px-3 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          Hidhe në kosh
        </button>
        <button
          type="submit"
          disabled={isBusy}
          className="rounded-lg bg-brand-600 px-3 py-1.5 font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          Ruaj
        </button>
      </NoteHeader>
      <div className="space-y-3 p-5">
        <div>
          <input
            aria-label="Titulli"
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby="title-error"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-lg font-semibold focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
          />
          <FieldError id="title-error" message={fieldErrors.title} />
        </div>
        <p className="text-xs text-slate-500">
          {formatMeeting(note)} · Ndryshuar {formatTimeAgo(note.updatedAt)}
        </p>
        <BodyField value={body} onChange={setBody} error={fieldErrors.body} />
      </div>
    </form>
  );
}
