import { formatMeeting } from '../lib/format.js';
import Markdown from './Markdown.jsx';
import NoteHeader from './NoteHeader.jsx';

export default function NoteReader({ note }) {
  return (
    <article>
      <NoteHeader backTo="/shared" backLabel="Të ndara me mua" />
      <p className="m-5 mb-0 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200">
        Ndarë nga <b className="font-medium">{note.ownerName}</b> · Vetëm për lexim
      </p>
      <div className="space-y-3 p-5">
        <h1 className="text-lg font-semibold wrap-anywhere">{note.title}</h1>
        <p className="text-xs text-slate-500">{formatMeeting(note)}</p>
        <Markdown>{note.body}</Markdown>
      </div>
    </article>
  );
}
