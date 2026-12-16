import express from 'express';
import cors from 'cors';
import { query } from './db.js';
import { handleError, handleUnknownRoute } from './middleware/errorHandlers.js';
import { requireUser } from './middleware/requireUser.js';
import { notesRouter } from './notes/routes.js';
import { trashRouter } from './trash/routes.js';

export const app = express();
app.disable('x-powered-by');
app.use(cors());

app.get('/api/health', async (_req, res) => {
  const { rows } = await query('SELECT count(*)::int AS notes FROM notes');
  res.json({ success: true, ok: true, ...rows[0] });
});

// No user needed: the user picker loads from here.
app.get('/api/users', async (_req, res) => {
  const { rows } = await query('SELECT id, name, email FROM users ORDER BY id');
  res.json({ success: true, users: rows });
});

app.use(['/api/notes', '/api/trash'], requireUser);

// Default is 100 KB, too small for some 50,000 character notes.
app.use(express.json({ limit: '1mb' }));

app.use('/api/notes', notesRouter);
app.use('/api/trash', trashRouter);

app.use(handleUnknownRoute);
app.use(handleError);
