import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pool } from '../src/db.js';
import { assertError, request } from '../test-support/api.js';

const SEEDED_USER_ID = 1;
const JSON_HEADERS = { 'Content-Type': 'application/json' };

test('unknown routes return our own 404', async () => {
  await assertError(await request('/api/xyz'), 404);
  await assertError(await request('/api/health', { method: 'DELETE' }), 404);
  await assertError(await request('/not-the-api'), 404);
});

test('a missing, malformed or unknown user returns 401', async () => {
  const invalidUserIds = [undefined, '', 'abc', '0', '-1', '1.5', '1e0', '0x1', '999999', '99999999999'];

  for (const userId of invalidUserIds) {
    await assertError(await request('/api/notes', { userId }), 401);
    await assertError(await request('/api/trash', { userId }), 401);
  }
});

test('invalid JSON returns our own 400', async () => {
  const response = await request('/api/notes/1', {
    method: 'PATCH',
    userId: SEEDED_USER_ID,
    headers: JSON_HEADERS,
    body: '{"title": ',
  });

  const { message } = await assertError(response, 400);
  assert.match(message, /JSON/);
});

test('the user is checked before the request body', async () => {
  const response = await request('/api/notes/1', {
    method: 'PATCH',
    headers: JSON_HEADERS,
    body: '{"title": ',
  });

  await assertError(response, 401);
});

test('a request over the size limit returns our own 400', async () => {
  const response = await request('/api/notes/1', {
    method: 'PATCH',
    userId: SEEDED_USER_ID,
    headers: JSON_HEADERS,
    body: JSON.stringify({ body: 'a'.repeat(1024 * 1024) }),
  });

  const { message } = await assertError(response, 400);
  assert.match(message, /madhe/);
});

test('the longest valid note body fits the size limit', async () => {
  const response = await request('/api/xyz', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ body: '€'.repeat(50_000) }),
  });

  // 404 means the body got through.
  await assertError(response, 404);
});

test('any other unreadable request returns our own 400', async () => {
  const response = await request('/api/notes/1', {
    method: 'PATCH',
    userId: SEEDED_USER_ID,
    headers: { 'Content-Type': 'application/json; charset=unknown' },
    body: '{}',
  });

  await assertError(response, 400);
});

test('an unexpected failure is logged but never shown to the user', async (t) => {
  const failure = new Error('password authentication failed for user "notes"');
  t.mock.method(pool, 'query', async () => {
    throw failure;
  });
  const logError = t.mock.method(console, 'error', () => {});

  const body = await assertError(await request('/api/health'), 500);

  assert.doesNotMatch(JSON.stringify(body), /password|stack/);
  assert.equal(logError.mock.callCount(), 1);
  assert.ok(logError.mock.calls[0].arguments.includes(failure));
});

test('public endpoints use the success format', async () => {
  const health = await (await request('/api/health')).json();
  assert.equal(health.success, true);

  const { success, users } = await (await request('/api/users')).json();
  assert.equal(success, true);
  assert.deepEqual(Object.keys(users[0]), ['id', 'name', 'email']);
});
