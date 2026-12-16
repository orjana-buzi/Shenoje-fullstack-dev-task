import { Router } from 'express';
import { notFound } from '../errors.js';
import { parseNoteId } from '../validation.js';
import { deleteNotePermanently, listTrashedNotes, restoreNote } from './queries.js';

export const trashRouter = Router();

const notInTrash = () => notFound('Shënimi nuk u gjet në kosh.');

trashRouter.get('/', async (req, res) => {
  const notes = await listTrashedNotes(req.user.id);
  res.json({ success: true, notes });
});

trashRouter.post('/:id/restore', async (req, res) => {
  const restored = await restoreNote(parseNoteId(req.params.id), req.user.id);
  if (!restored) throw notInTrash();

  res.json({ success: true });
});

trashRouter.delete('/:id', async (req, res) => {
  const deleted = await deleteNotePermanently(parseNoteId(req.params.id), req.user.id);
  if (!deleted) throw notInTrash();

  res.json({ success: true });
});
