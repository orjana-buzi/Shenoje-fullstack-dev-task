import { Outlet, useLocation } from 'react-router';
import { useCurrentUser } from '../user/CurrentUserContext.jsx';
import MobileHeader from './MobileHeader.jsx';
import MobileTabs from './MobileTabs.jsx';
import Sidebar from './Sidebar.jsx';
import { UnsavedChangesProvider } from './UnsavedChanges.jsx';

export default function AppLayout() {
  const { userId } = useCurrentUser();
  const { pathname } = useLocation();

  return (
    <UnsavedChangesProvider>
      <div className="flex h-dvh flex-col bg-white md:flex-row">
        <MobileHeader />
        <Sidebar />
        {/* The key starts every page from the top, and resets its search for a new user. */}
        <main key={`${userId}${pathname}`} className="relative min-h-0 min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
        <MobileTabs />
      </div>
    </UnsavedChangesProvider>
  );
}
