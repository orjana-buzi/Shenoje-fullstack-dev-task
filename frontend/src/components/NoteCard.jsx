import { Link } from 'react-router';
import { formatDate, formatDuration } from '../lib/format.js';

export default function NoteCard({ note }) {
  const { id, title, excerpt, meetingAt, durationSec, shareCount, ownerName } = note;

  return (
    <Link
      to={`/notes/${id}`}
      className="block h-full rounded-lg border border-slate-200 p-4 wrap-anywhere hover:border-brand-500 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-medium">{title}</h2>
        {shareCount > 0 && (
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            E ndarë me {shareCount}
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {formatDate(meetingAt)} · {formatDuration(durationSec)}
      </p>
      {ownerName && <p className="mt-1 text-xs text-slate-500">Ndarë nga {ownerName}</p>}
      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{excerpt}</p>
    </Link>
  );
}
