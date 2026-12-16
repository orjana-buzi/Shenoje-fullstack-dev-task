import { Link } from 'react-router';

export default function NoteHeader({ backTo, backLabel, children }) {
  return (
    <header className="sticky top-0 flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-3 text-sm">
      <Link to={backTo} className="mr-auto py-1.5 text-slate-500 hover:text-slate-800">
        ← {backLabel}
      </Link>
      <div className="flex gap-2">{children}</div>
    </header>
  );
}
