import { createBrowserRouter, Navigate } from 'react-router';
import ErrorState from './components/ErrorState.jsx';
import AppLayout from './layout/AppLayout.jsx';
import NotesPage from './pages/NotesPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import SharedPage from './pages/SharedPage.jsx';
import TrashPage from './pages/TrashPage.jsx';

const crashScreen = (
  <ErrorState message="Ndodhi një gabim i papritur." onRetry={() => window.location.reload()} />
);

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: crashScreen,
    children: [
      { index: true, element: <Navigate to="/notes" replace /> },
      { path: 'notes', element: <NotesPage /> },
      { path: 'shared', element: <SharedPage /> },
      { path: 'trash', element: <TrashPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
