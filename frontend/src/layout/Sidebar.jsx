import { NavLink } from 'react-router';
import { useOwnNotes, useSharedNotes, useTrashedNotes } from '../api/hooks.js';
import UserPicker from './UserPicker.jsx';

const linkClass = ({ isActive }) =>
  `flex items-center justify-between rounded-md px-2.5 py-1.5 ${
    isActive ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function Sidebar({ className }) {
  const views = [
    { path: '/notes', label: 'Shënimet e mia', notes: useOwnNotes().data },
    { path: '/shared', label: 'Të ndara me mua', notes: useSharedNotes().data },
    { path: '/trash', label: 'Koshi', notes: useTrashedNotes().data },
  ];

  return (
    <aside className={`w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-50 ${className}`}>
      <p className="px-5 pt-5 pb-4 text-base font-semibold">Shënime Takimesh</p>
      <nav className="space-y-0.5 px-3 text-sm">
        {views.map(({ path, label, notes }) => (
          <NavLink key={path} to={path} end className={linkClass}>
            <span>{label}</span>
            <span className="text-xs">{notes?.length ?? '–'}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-slate-200 p-3">
        <UserPicker />
      </div>
    </aside>
  );
}
