import { Outlet } from 'react-router';
import { useCurrentUser } from '../user/CurrentUserContext.jsx';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  const { userId } = useCurrentUser();

  return (
    <div className="flex h-dvh bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto">
        {/* The key resets the page, e.g. its search, for a new user. */}
        <Outlet key={userId} />
      </main>
    </div>
  );
}
