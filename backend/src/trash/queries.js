import { query } from '../db.js';

export const listTrashedNotes = async (userId) => {
  const { rows } = await query(
    `SELECT n.id, n.title, t.created_at AS "trashedAt"
     FROM trash t
     JOIN notes n ON n.id = t.note_id
     WHERE t.user_id = $1
     ORDER BY t.created_at DESC, t.id DESC`,
    [userId],
  );
  return rows;
};

// Both return false when the note isn't in this user's trash.
export const restoreNote = async (noteId, userId) => {
  const { rowCount } = await query('DELETE FROM trash WHERE note_id = $1 AND user_id = $2', [noteId, userId]);
  return rowCount === 1;
};

// The database removes the shares and the trash row too.
export const deleteNotePermanently = async (noteId, userId) => {
  const { rowCount } = await query(
    `DELETE FROM notes n
     USING trash t
     WHERE t.note_id = n.id AND n.id = $1 AND t.user_id = $2`,
    [noteId, userId],
  );
  return rowCount === 1;
};
