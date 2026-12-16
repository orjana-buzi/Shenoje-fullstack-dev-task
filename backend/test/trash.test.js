import { test } from 'node:test';
import assert from 'node:assert/strict';
import { query } from '../src/db.js';
import { assertError, request } from '../test-support/api.js';
import { createNote, createUser, shareNote, trashNote } from '../test-support/fixtures.js';

const owner = await createUser('Pronari');
const reader = await createUser('Lexuesi');

const createTrashedNote = async (note) => {
  const noteId = await createNote(owner, note);
  await shareNote(noteId, reader);
  await trashNote(noteId);
  return noteId;
};

const restore = (noteId, userId) => request(`/api/trash/${noteId}/restore`, { method: 'POST', userId });

const deletePermanently = (noteId, userId) => request(`/api/trash/${noteId}`, { method: 'DELETE', userId });

const listIds = async (path, userId) => {
  const { notes } = await (await request(path, { userId })).json();
  return notes.map(({ id }) => id);
};

const countRows = async (noteId) => {
  const { rows } = await query(
    `SELECT (SELECT count(*)::int FROM notes WHERE id = $1) AS notes,
            (SELECT count(*)::int FROM note_shares WHERE note_id = $1) AS shares,
            (SELECT count(*)::int FROM trash WHERE note_id = $1) AS trash`,
    [noteId],
  );
  return rows[0];
};

test("the trash lists the user's own notes, most recently trashed first", async () => {
  const user = await createUser('Arta');
  const first = await createNote(user, { title: 'I pari' });
  const second = await createNote(user, { title: 'I dyti' });
  await createNote(user);
  await trashNote(second);
  await trashNote(first);
  await createTrashedNote();

  const response = await request('/api/trash', { userId: user });
  assert.equal(response.status, 200);

  const { success, notes } = await response.json();
  assert.equal(success, true);
  assert.deepEqual(notes.map(({ title }) => title), ['I pari', 'I dyti']);
  assert.ok(notes[0].trashedAt);
  assert.ok(!('body' in notes[0]));
});

test('a trashed note leaves the shared list and comes back after it is restored', async () => {
  const noteId = await createNote(owner);
  await shareNote(noteId, reader);
  assert.ok((await listIds('/api/notes/shared', reader)).includes(noteId));

  await request(`/api/notes/${noteId}`, { method: 'DELETE', userId: owner });
  assert.ok(!(await listIds('/api/notes/shared', reader)).includes(noteId));
  assert.ok(!(await listIds('/api/notes', owner)).includes(noteId));

  const response = await restore(noteId, owner);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.ok((await listIds('/api/notes/shared', reader)).includes(noteId));
  assert.ok((await listIds('/api/notes', owner)).includes(noteId));
  assert.ok(!(await listIds('/api/trash', owner)).includes(noteId));
});

test('deleting permanently removes the note, its shares and its trash row', async () => {
  const noteId = await createTrashedNote();

  const response = await deletePermanently(noteId, owner);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.deepEqual(await countRows(noteId), { notes: 0, shares: 0, trash: 0 });
});

test("a note in someone else's trash returns 404, even if it was shared with you", async () => {
  const noteId = await createTrashedNote();

  await assertError(await restore(noteId, reader), 404);
  await assertError(await deletePermanently(noteId, reader), 404);

  assert.deepEqual(await countRows(noteId), { notes: 1, shares: 1, trash: 1 });
});

test('a note that is not in the trash returns 404 and is kept', async () => {
  const noteId = await createNote(owner);

  await assertError(await restore(noteId, owner), 404);
  await assertError(await deletePermanently(noteId, owner), 404);

  assert.equal((await countRows(noteId)).notes, 1);
});

test('an invalid id returns 400 and an impossible one 404', async () => {
  for (const id of ['abc', '0', '-1', '1.5', '1e1']) {
    await assertError(await restore(id, owner), 400);
    await assertError(await deletePermanently(id, owner), 400);
  }
  await assertError(await restore('99999999999', owner), 404);
  await assertError(await deletePermanently('99999999999', owner), 404);
});
