import { test } from 'node:test';
import assert from 'node:assert/strict';
import { query } from '../src/db.js';
import { moveNoteToTrash } from '../src/notes/queries.js';
import { assertError, request } from '../test-support/api.js';
import { createNote, createUser, shareNote, trashNote } from '../test-support/fixtures.js';

const owner = await createUser('Pronari');
const reader = await createUser('Lexuesi');
const stranger = await createUser('I huaji');

const createSharedNote = async (note) => {
  const noteId = await createNote(owner, note);
  await shareNote(noteId, reader);
  return noteId;
};

const getNote = (noteId, userId) => request(`/api/notes/${noteId}`, { userId });

const editNote = (noteId, userId, changes) =>
  request(`/api/notes/${noteId}`, {
    method: 'PATCH',
    userId,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });

const moveToTrash = (noteId, userId) => request(`/api/notes/${noteId}`, { method: 'DELETE', userId });

const listNotes = async (path, userId) => {
  const response = await request(path, { userId });
  assert.equal(response.status, 200);

  const { success, notes } = await response.json();
  assert.equal(success, true);
  return notes;
};

test('own notes come newest meeting first, without trashed notes or bodies', async () => {
  const user = await createUser('Arta');
  const older = await createNote(user, { meetingAt: '2026-02-01' });
  const newer = await createNote(user, { meetingAt: '2026-03-01', body: '## Vendimet\n- **Heqim** importuesin' });
  await trashNote(await createNote(user));
  await shareNote(newer, reader);
  await shareNote(newer, stranger);

  const notes = await listNotes('/api/notes', user);

  assert.deepEqual(notes.map(({ id }) => id), [newer, older]);
  assert.deepEqual(notes.map(({ shareCount }) => shareCount), [2, 0]);
  assert.equal(notes[0].excerpt, 'Vendimet · Heqim importuesin');
  assert.ok(notes.every((note) => !('body' in note)));
});

test('shared notes show the owner and leave out trashed notes', async () => {
  const user = await createUser('Drita');
  const older = await createNote(owner, { meetingAt: '2026-02-01' });
  const newer = await createNote(owner, { meetingAt: '2026-03-01' });
  const trashed = await createNote(owner);
  for (const noteId of [older, newer, trashed]) await shareNote(noteId, user);
  await trashNote(trashed);

  const notes = await listNotes('/api/notes/shared', user);

  assert.deepEqual(notes.map(({ id }) => id), [newer, older]);
  assert.equal(notes[0].ownerName, 'Pronari');
  assert.ok(notes.every((note) => !('body' in note)));
});

test('a note says whether the user owns it', async () => {
  const noteId = await createSharedNote({ body: 'Teksti i plotë' });

  const { note: ownNote } = await (await getNote(noteId, owner)).json();
  const { note: sharedNote } = await (await getNote(noteId, reader)).json();

  assert.equal(ownNote.isOwner, true);
  assert.equal(sharedNote.isOwner, false);
  assert.equal(sharedNote.ownerName, 'Pronari');
  assert.equal(sharedNote.body, 'Teksti i plotë');
});

test("someone else's note that isn't shared returns 404", async () => {
  const noteId = await createNote(owner);

  await assertError(await getNote(noteId, stranger), 404);
  await assertError(await editNote(noteId, stranger, { title: 'Tjetër' }), 404);
  await assertError(await moveToTrash(noteId, stranger), 404);
});

test('a trashed note returns 404 for its owner and its readers', async () => {
  const noteId = await createSharedNote();
  await trashNote(noteId);

  for (const userId of [owner, reader]) {
    await assertError(await getNote(noteId, userId), 404);
    await assertError(await editNote(noteId, userId, { title: 'Tjetër' }), 404);
    await assertError(await moveToTrash(noteId, userId), 404);
  }
});

test('editing or trashing a note shared with you returns 403', async () => {
  const noteId = await createSharedNote({ title: 'Origjinali' });

  await assertError(await editNote(noteId, reader, { title: 'Tjetër' }), 403);
  await assertError(await moveToTrash(noteId, reader), 403);

  const { note } = await (await getNote(noteId, owner)).json();
  assert.equal(note.title, 'Origjinali');
});

test('the owner can edit the title, the body or both', async () => {
  const noteId = await createNote(owner, { title: 'Titulli', body: 'Teksti' });

  const titleEdit = await editNote(noteId, owner, { title: '  Titulli i ri  ' });
  assert.equal(titleEdit.status, 200);
  const { note } = await titleEdit.json();
  assert.equal(note.title, 'Titulli i ri');
  assert.equal(note.body, 'Teksti');
  assert.ok(new Date(note.updatedAt) > new Date('2026-01-11'));

  const { note: emptied } = await (await editNote(noteId, owner, { body: '' })).json();
  assert.equal(emptied.title, 'Titulli i ri');
  assert.equal(emptied.body, '');

  const { note: both } = await (await editNote(noteId, owner, { title: 'A', body: 'B' })).json();
  assert.deepEqual([both.title, both.body], ['A', 'B']);
});

test('the title and body limits are inclusive', async () => {
  const noteId = await createNote(owner);

  const longest = await editNote(noteId, owner, { title: 'a'.repeat(200), body: '€'.repeat(50_000) });
  assert.equal(longest.status, 200);

  const tooLong = await editNote(noteId, owner, { title: 'a'.repeat(201), body: 'a'.repeat(50_001) });
  const { errors } = await assertError(tooLong, 400);
  assert.deepEqual(Object.keys(errors), ['title', 'body']);
});

test('invalid changes return 400 and leave the note as it was', async () => {
  const noteId = await createNote(owner, { title: 'Titulli' });
  const invalidChanges = [
    undefined,
    null,
    [],
    {},
    { title: '' },
    { title: '   ' },
    { title: null },
    { title: 5 },
    { body: 5 },
    { title: 'a\0b' },
    { body: 'a\0b' },
    { title: 'Tjetër', userId: stranger },
  ];

  for (const changes of invalidChanges) {
    await assertError(await editNote(noteId, owner, changes), 400);
  }

  const { note } = await (await getNote(noteId, owner)).json();
  assert.equal(note.title, 'Titulli');
});

test('an empty title is reported on its field', async () => {
  const noteId = await createNote(owner);

  const { message, errors } = await assertError(await editNote(noteId, owner, { title: ' ' }), 400);

  assert.equal(message, 'Titulli nuk mund të jetë bosh.');
  assert.deepEqual(errors, { title: message });
});

test('an invalid id returns 400 and an impossible one 404', async () => {
  for (const id of ['abc', '0', '-1', '1.5', '1e1', '%E0%A4%A']) {
    await assertError(await getNote(id, owner), 400);
    await assertError(await editNote(id, owner, { title: 'Tjetër' }), 400);
    await assertError(await moveToTrash(id, owner), 400);
  }
  await assertError(await getNote('99999999999', owner), 404);
});

test('trashing adds a trash row and keeps the note', async () => {
  const noteId = await createSharedNote();

  const response = await moveToTrash(noteId, owner);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });

  const { rows } = await query(
    'SELECT t.user_id FROM trash t JOIN notes n ON n.id = t.note_id WHERE t.note_id = $1',
    [noteId],
  );
  assert.deepEqual(rows, [{ user_id: owner }]);
});

test('a note that was just trashed is not trashed twice', async () => {
  const noteId = await createNote(owner);

  assert.equal(await moveNoteToTrash(noteId), true);
  assert.equal(await moveNoteToTrash(noteId), false);
});
