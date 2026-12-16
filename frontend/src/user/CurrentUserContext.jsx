import { createContext, use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../api/client.js';
import { userKeys } from '../api/keys.js';
import ErrorState from '../components/ErrorState.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { readItem, writeItem } from '../lib/storage.js';

const STORAGE_KEY = 'shenime.userId';

const CurrentUserContext = createContext(null);

export const useCurrentUser = () => use(CurrentUserContext);

export function CurrentUserProvider({ children }) {
  const queryClient = useQueryClient();
  const [savedId, setSavedId] = useState(() => Number(readItem(STORAGE_KEY)));
  const { data: users, error, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await apiRequest('/users')).users,
  });

  if (error && !users) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!users) return <Skeleton />;
  if (users.length === 0) return <ErrorState message="Nuk ka asnjë përdorues." onRetry={refetch} />;

  const { id: userId } = users.find(({ id }) => id === savedId) ?? users[0];

  const switchUser = (id) => {
    writeItem(STORAGE_KEY, id);
    setSavedId(id);
    queryClient.removeQueries({ queryKey: userKeys.all });
  };

  return <CurrentUserContext value={{ users, userId, switchUser }}>{children}</CurrentUserContext>;
}
