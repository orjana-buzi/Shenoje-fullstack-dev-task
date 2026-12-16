import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/Toast.jsx';
import { useCurrentUser } from '../user/CurrentUserContext.jsx';
import { apiRequest } from './client.js';
import { userKeys } from './keys.js';

const useNoteList = (name, path) => {
  const { userId } = useCurrentUser();

  return useQuery({
    queryKey: userKeys.list(userId, name),
    queryFn: async () => (await apiRequest(path, { userId })).notes,
  });
};

export const useOwnNotes = () => useNoteList('own', '/notes');
export const useSharedNotes = () => useNoteList('shared', '/notes/shared');
export const useTrashedNotes = () => useNoteList('trash', '/trash');

export const useNote = (noteId) => {
  const { userId } = useCurrentUser();
  const noteKey = userKeys.note(userId, noteId);
  const isChanging = useIsMutating({ mutationKey: noteKey }) > 0;

  return useQuery({
    queryKey: noteKey,
    queryFn: async () => (await apiRequest(`/notes/${encodeURIComponent(noteId)}`, { userId })).note,
    // Never start editing from an old copy.
    gcTime: 0,
    enabled: !isChanging,
  });
};

// The toasts live here so they also show after the user leaves the page.
export const useSaveNote = (noteId) => {
  const { userId } = useCurrentUser();
  const queryClient = useQueryClient();
  const showToast = useToast();
  const noteKey = userKeys.note(userId, String(noteId));

  return useMutation({
    mutationKey: noteKey,
    mutationFn: async (changes) =>
      (await apiRequest(`/notes/${noteId}`, { userId, method: 'PATCH', body: changes })).note,
    onMutate: () => showToast(null),
    onError: ({ message }) => showToast({ title: 'Shënimi nuk u ruajt', message, isError: true }),
    onSuccess: (note) => {
      showToast({ title: 'Shënimi u ruajt' });
      // Skip a note that is no longer open.
      queryClient.setQueryData(noteKey, (current) => current && note);
      // Not returned: the save is done, the lists can reload on their own.
      queryClient.invalidateQueries({ queryKey: userKeys.lists(userId) });
    },
  });
};

export const useTrashNote = (noteId) => {
  const { userId } = useCurrentUser();
  const queryClient = useQueryClient();
  const showToast = useToast();

  return useMutation({
    mutationKey: userKeys.note(userId, String(noteId)),
    mutationFn: () => apiRequest(`/notes/${noteId}`, { userId, method: 'DELETE' }),
    onMutate: () => showToast(null),
    onError: ({ message }) => showToast({ title: 'Shënimi nuk u hodh në kosh', message, isError: true }),
    onSuccess: () => {
      showToast({ title: 'Shënimi u hodh në kosh' });
      return queryClient.invalidateQueries({ queryKey: userKeys.lists(userId) });
    },
  });
};

const useTrashAction = (noteId, { path, method, successTitle, errorTitle }) => {
  const { userId } = useCurrentUser();
  const queryClient = useQueryClient();
  const showToast = useToast();

  return useMutation({
    mutationKey: userKeys.note(userId, String(noteId)),
    mutationFn: () => apiRequest(path, { userId, method }),
    onMutate: () => showToast(null),
    onError: ({ message }) => showToast({ title: errorTitle, message, isError: true }),
    onSuccess: () => {
      showToast({ title: successTitle });
      queryClient.setQueryData(userKeys.list(userId, 'trash'), (notes) =>
        notes?.filter(({ id }) => id !== noteId),
      );
    },
    // Also after an error: the note may already be gone from the trash.
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKeys.lists(userId) }),
  });
};

export const useRestoreNote = (noteId) =>
  useTrashAction(noteId, {
    path: `/trash/${noteId}/restore`,
    method: 'POST',
    successTitle: 'Shënimi u rikthye',
    errorTitle: 'Shënimi nuk u rikthye',
  });

export const useDeleteNote = (noteId) =>
  useTrashAction(noteId, {
    path: `/trash/${noteId}`,
    method: 'DELETE',
    successTitle: 'Shënimi u fshi përgjithmonë',
    errorTitle: 'Shënimi nuk u fshi',
  });
