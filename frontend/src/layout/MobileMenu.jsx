import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ToastArea } from '../components/Toast.jsx';
import Sidebar from './Sidebar.jsx';

export default function MobileMenu() {
  const { key: locationKey } = useLocation();
  const menuRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  // Close on the back button.
  useEffect(() => menuRef.current.close(), [locationKey]);

  // Close when the screen gets wide enough for the sidebar, e.g. a rotated phone.
  useEffect(() => {
    if (!isOpen) return undefined;

    const wideScreen = window.matchMedia('(min-width: 48rem)');
    const closeMenu = () => menuRef.current.close();
    wideScreen.addEventListener('change', closeMenu);
    return () => wideScreen.removeEventListener('change', closeMenu);
  }, [isOpen]);

  const openMenu = () => {
    menuRef.current.showModal();
    setIsOpen(true);
  };

  const closeOnChoice = ({ target }) => {
    const isOutside = target === menuRef.current;
    if (isOutside || target.closest('a')) menuRef.current.close();
  };

  return (
    <>
      <header className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5 md:hidden">
        <button
          type="button"
          aria-label="Hap menunë"
          aria-haspopup="dialog"
          onClick={openMenu}
          className="grid size-10 place-items-center rounded-md text-slate-600 hover:bg-slate-100"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 stroke-current stroke-[1.5]">
            <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
          </svg>
        </button>
        <p className="font-semibold">Shënime Takimesh</p>
      </header>
      <dialog
        ref={menuRef}
        aria-label="Menyja"
        onClick={closeOnChoice}
        onClose={() => setIsOpen(false)}
        className="h-dvh max-h-none backdrop:bg-[rgb(15_23_42/0.4)]"
      >
        <Sidebar className="flex h-full" />
        <button
          type="button"
          aria-label="Mbyll menunë"
          onClick={() => menuRef.current.close()}
          className="absolute top-3 right-3 size-10 rounded-md text-slate-500 hover:bg-slate-100"
        >
          ✕
        </button>
        {/* An open dialog covers the page, so it needs its own toasts, above the user picker. */}
        {isOpen && <ToastArea className="bottom-24" />}
      </dialog>
    </>
  );
}
