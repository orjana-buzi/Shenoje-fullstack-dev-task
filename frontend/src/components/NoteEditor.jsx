import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useSaveNote, useTrashNote } from '../api/hooks.js';
import { useConfirmLeave, useUnsavedChanges } from '../layout/UnsavedChanges.jsx';
import { getDraftKey, readDraft, removeDraft, useKeepDraft } from '../lib/drafts.js';
import { formatMeeting, formatTimeAgo } from '../lib/format.js';
import { useCurrentUser } from '../user/CurrentUserContext.jsx';
import BodyField from './BodyField.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import FieldError from './FieldError.jsx';
import NoteHeader from './NoteHeader.jsx';

const isDifferent = (text, note) => text.title.trim() !== note.title || text.body !== note.body;

export default function NoteEditor({ note }) {
  const { userId } = useCurrentUser();
  const draftKey = getDraftKey(userId, note.id);
  const [oldDraft, setOldDraft] = useState(() => {
    const draft = readDraft(draftKey);
    return draft && isDifferent(draft, note) ? draft : null;
  });
  const [savedNote, setSavedNote] = useState(note);
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const saveNote = useSaveNote(note.id);
  const trashNote = useTrashNote(note.id);
  const navigate = useNavigate();
  const confirmLeave = useConfirmLeave();

  const isBusy = saveNote.isPending || trashNote.isPending;
  const fieldErrors = saveNote.error?.fieldErrors ?? {};

  const isUnsaved = isDifferent({ title, body }, savedNote) && !trashNote.isSuccess;
  useUnsavedChanges(isUnsaved, draftKey);

  // Before useKeepDraft, which saves the draft again if the user continues with it.
  useEffect(() => {
    if (!oldDraft) removeDraft(draftKey);
  }, [oldDraft, draftKey]);
  useKeepDraft(draftKey, { title, body }, isUnsaved);

  // After the lines above, so the warning is already off.
  useEffect(() => {
    if (trashNote.isSuccess) navigate('/notes', { replace: true });
  }, [trashNote.isSuccess, navigate]);

  const handleSave = (event) => {
    event.preventDefault();
    if (isBusy) return;

    saveNote.mutate({ title, body }, { onSuccess: setSavedNote });
  };

  const continueDraft = () => {
    setTitle(oldDraft.title);
    setBody(oldDraft.body);
    setOldDraft(null);
  };

  return (
    <form onSubmit={handleSave}>
      <NoteHeader backTo="/notes" backLabel="Shënimet e mia">
        <button
          type="button"
          onClick={() => confirmLeave(() => trashNote.mutate())}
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
            spellCheck={false}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby="title-error"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-lg font-semibold focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
          />
          <FieldError id="title-error" message={fieldErrors.title} />
        </div>
        <p className="text-xs text-slate-500">
          {formatMeeting(note)} · Ndryshuar {formatTimeAgo(savedNote.updatedAt)}
        </p>
        <BodyField value={body} onChange={setBody} error={fieldErrors.body} />
      </div>
      {oldDraft && (
        <ConfirmDialog
          title="Keni ndryshime të paruajtura"
          text="Doni të vazhdoni aty ku e latë?"
          safeLabel="Vazhdo"
          dangerLabel="Fshiji ndryshimet"
          onSafe={continueDraft}
          onDanger={() => setOldDraft(null)}
        />
      )}
    </form>
  );
}
