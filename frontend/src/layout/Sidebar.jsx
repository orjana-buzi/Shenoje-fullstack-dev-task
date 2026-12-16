import { NavLink } from 'react-router';
import UserPicker from './UserPicker.jsx';
import { useViews } from './useViews.js';

const linkClass = ({ isActive }) =>
  `flex items-center justify-between rounded-md px-2.5 py-1.5 ${
    isActive ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-50 md:flex">
      <p className="px-5 pt-5 pb-4 text-base font-semibold">Shënime Takimesh</p>
      <nav className="space-y-0.5 px-3 text-sm">
        {useViews().map(({ path, label, count }) => (
          <NavLink key={path} to={path} end className={linkClass}>
            <span>{label}</span>
            <span className="text-xs">{count}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-slate-200 p-3">
        <UserPicker />
      </div>
    </aside>
  );
}
