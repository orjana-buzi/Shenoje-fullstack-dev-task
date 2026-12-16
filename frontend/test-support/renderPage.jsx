import { render } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { queryClient } from '../src/api/queryClient.js';
import { ToastProvider } from '../src/components/Toast.jsx';
import { UnsavedChangesProvider } from '../src/layout/UnsavedChanges.jsx';
import UserPicker from '../src/layout/UserPicker.jsx';
import NotePage from '../src/pages/NotePage.jsx';
import NotesPage from '../src/pages/NotesPage.jsx';
import TrashPage from '../src/pages/TrashPage.jsx';
import { CurrentUserProvider } from '../src/user/CurrentUserContext.jsx';

const layout = (
  <UnsavedChangesProvider>
    <UserPicker />
    <Outlet />
  </UnsavedChangesProvider>
);

// The real pages with only the user picker around them.
export const renderPage = (path) => {
  const router = createMemoryRouter(
    [
      {
        element: layout,
        children: [
          { path: '/notes', element: <NotesPage /> },
          { path: '/notes/:noteId', element: <NotePage /> },
          { path: '/trash', element: <TrashPage /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <CurrentUserProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </CurrentUserProvider>
    </QueryClientProvider>,
  );
};
