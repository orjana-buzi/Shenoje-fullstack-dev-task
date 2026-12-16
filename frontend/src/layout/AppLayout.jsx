import { Outlet } from 'react-router';
import { useCurrentUser } from '../user/CurrentUserContext.jsx';
import MobileMenu from './MobileMenu.jsx';
import Sidebar from './Sidebar.jsx';
import { UnsavedChangesProvider } from './UnsavedChanges.jsx';

export default function AppLayout() {
  const { userId } = useCurrentUser();

  return (
    <UnsavedChangesProvider>
      <div className="flex h-dvh flex-col bg-white md:flex-row">
        <MobileMenu />
        <Sidebar className="hidden md:flex" />
        <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto">
          {/* The key resets the page, e.g. its search, for a new user. */}
          <Outlet key={userId} />
        </main>
      </div>
    </UnsavedChangesProvider>
  );
}
