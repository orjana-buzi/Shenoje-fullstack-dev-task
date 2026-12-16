import { Outlet } from 'react-router';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  return (
    <div className="flex h-dvh bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
