import { vi } from 'vitest';

export const currentUser = { id: 1, name: 'Arta Krasniqi' };

// Replies by "METHOD /path". A reply can be a function of the user id. Returns the list of requests that were sent.
export const mockApi = (replies) => {
  const requests = [];
  const allReplies = { 'GET /users': { users: [currentUser] }, ...replies };

  vi.stubGlobal('fetch', async (url, { method, headers }) => {
    const request = `${method} ${url.replace('/api', '')}`;
    requests.push(request);

    const reply = allReplies[request] ?? { status: 500, message: `No reply for ${request}` };
    const { status = 200, ...data } = typeof reply === 'function' ? reply(headers['X-User-Id']) : reply;
    return Response.json({ success: status === 200, ...data }, { status });
  });

  return requests;
};
