import { Router } from 'express';
import { forbidden, noteNotFound } from '../errors.js';
import { parseNoteChanges, parseNoteId } from '../validation.js';
import { toExcerpt } from './excerpt.js';
import { findVisibleNote, listOwnNotes, listSharedNotes, moveNoteToTrash, updateNote } from './queries.js';

export const notesRouter = Router();

const toListItem = ({ bodyStart, ...note }) => ({ ...note, excerpt: toExcerpt(bodyStart) });

const getVisibleNote = async (noteId, userId) => {
  const note = await findVisibleNote(noteId, userId);
  if (!note) throw noteNotFound();
  return note;
};

const assertOwner = async (noteId, userId) => {
  const { isOwner } = await getVisibleNote(noteId, userId);
  if (!isOwner) throw forbidden('Ky shënim është i ndarë me ju vetëm për lexim.');
};

notesRouter.get('/', async (req, res) => {
  const notes = await listOwnNotes(req.user.id);
  res.json({ success: true, notes: notes.map(toListItem) });
});

// Must stay above /:id.
notesRouter.get('/shared', async (req, res) => {
  const notes = await listSharedNotes(req.user.id);
  res.json({ success: true, notes: notes.map(toListItem) });
});

notesRouter.get('/:id', async (req, res) => {
  const note = await getVisibleNote(parseNoteId(req.params.id), req.user.id);
  res.json({ success: true, note });
});

notesRouter.patch('/:id', async (req, res) => {
  const noteId = parseNoteId(req.params.id);
  const changes = parseNoteChanges(req.body);

  await assertOwner(noteId, req.user.id);
  await updateNote(noteId, changes);

  const note = await getVisibleNote(noteId, req.user.id);
  res.json({ success: true, note });
});

notesRouter.delete('/:id', async (req, res) => {
  const noteId = parseNoteId(req.params.id);

  await assertOwner(noteId, req.user.id);
  if (!(await moveNoteToTrash(noteId))) throw noteNotFound();

  res.json({ success: true });
});
