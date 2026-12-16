import { useQuery } from '@tanstack/react-query';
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
