import { NavLink } from 'react-router';
import { useViews } from './useViews.js';

const ICONS = {
  '/notes': 'M5 3h10v14H5zM8 7h4M8 10h4M8 13h2',
  '/shared': 'M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 16c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4M13 4.3a2.5 2.5 0 0 1 0 4.4M14 12.2c1.8.5 3 1.8 3 3.8',
  '/trash': 'M4 6h12M8 6V4h4v2M6 6l.7 11h6.6L14 6',
};

const tabClass = ({ isActive }) =>
  `grid h-14 place-content-center justify-items-center gap-0.5 ${
    isActive ? 'font-medium text-brand-700' : 'text-slate-600'
  }`;

export default function MobileTabs() {
  return (
    <nav className="grid grid-cols-3 border-t border-slate-200 bg-slate-50 text-xs md:hidden">
      {useViews().map(({ path, shortLabel, count }) => (
        <NavLink key={path} to={path} end className={tabClass}>
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="size-5 fill-none stroke-current stroke-[1.5]"
          >
            <path d={ICONS[path]} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            {shortLabel} · {count}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}
