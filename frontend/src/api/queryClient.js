import { QueryClient } from '@tanstack/react-query';

// Show errors right away instead of retrying or waiting for a connection.
const failFast = { retry: false, networkMode: 'always' };

export const queryClient = new QueryClient({
  defaultOptions: { queries: failFast, mutations: failFast },
});
