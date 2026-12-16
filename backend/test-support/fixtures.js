import { randomUUID } from 'node:crypto';
import { query } from '../src/db.js';

const testUserIds = [];

export const createUser = async (name) => {
  const { rows } = await query('INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id', [
    name,
    `${randomUUID()}@test.local`,
  ]);
  testUserIds.push(rows[0].id);
  return rows[0].id;
};

export const createNote = async (ownerId, { title = 'Takim', body = 'Shënim', meetingAt = '2026-01-10' } = {}) => {
  const { rows } = await query(
    `INSERT INTO notes (user_id, title, body, meeting_at, duration_sec, updated_at)
     VALUES ($1, $2, $3, $4, 1800, '2026-01-10') RETURNING id`,
    [ownerId, title, body, meetingAt],
  );
  return rows[0].id;
};

export const shareNote = (noteId, userId) =>
  query('INSERT INTO note_shares (note_id, user_id) VALUES ($1, $2)', [noteId, userId]);

export const trashNote = (noteId) =>
  query('INSERT INTO trash (user_id, note_id) SELECT user_id, id FROM notes WHERE id = $1', [noteId]);

// Their notes, shares and trash rows go with them.
export const deleteTestUsers = () => query('DELETE FROM users WHERE id = ANY($1)', [testUserIds]);
