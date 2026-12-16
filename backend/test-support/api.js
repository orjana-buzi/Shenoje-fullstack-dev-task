import { once } from 'node:events';
import assert from 'node:assert/strict';
import { after } from 'node:test';
import { app } from '../src/app.js';
import { pool } from '../src/db.js';
import { deleteTestUsers } from './fixtures.js';

// Not in test/, because node:test would run it as a test.
const server = app.listen(0);
await once(server, 'listening');

after(async () => {
  server.close();
  await deleteTestUsers();
  await pool.end();
});

export const request = (path, { userId, headers, ...options } = {}) =>
  fetch(`http://localhost:${server.address().port}${path}`, {
    ...options,
    headers: {
      ...(userId !== undefined && { 'X-User-Id': String(userId) }),
      ...headers,
    },
  });

export const assertError = async (response, expectedStatus) => {
  assert.equal(response.status, expectedStatus);
  assert.match(response.headers.get('content-type'), /application\/json/);

  const body = await response.json();
  assert.equal(body.success, false);
  assert.ok(body.message, 'an error needs a message for the user');
  return body;
};
