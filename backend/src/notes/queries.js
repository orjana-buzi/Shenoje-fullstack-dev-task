import { query } from '../db.js';

const NOT_TRASHED = 'NOT EXISTS (SELECT 1 FROM trash t WHERE t.note_id = n.id)';

// Lists never load the full body.
const LIST_COLUMNS = `
  n.id, n.title, left(n.body, 300) AS "bodyStart",
  n.meeting_at AS "meetingAt", n.duration_sec AS "durationSec"`;

export const listOwnNotes = async (userId) => {
  const { rows } = await query(
    `SELECT ${LIST_COLUMNS},
            (SELECT count(*)::int FROM note_shares s WHERE s.note_id = n.id) AS "shareCount"
     FROM notes n
     WHERE n.user_id = $1 AND ${NOT_TRASHED}
     ORDER BY n.meeting_at DESC, n.id DESC`,
    [userId],
  );
  return rows;
};

export const listSharedNotes = async (userId) => {
  const { rows } = await query(
    `SELECT ${LIST_COLUMNS}, owner.name AS "ownerName"
     FROM note_shares s
     JOIN notes n ON n.id = s.note_id
     JOIN users owner ON owner.id = n.user_id
     WHERE s.user_id = $1 AND ${NOT_TRASHED}
     ORDER BY n.meeting_at DESC, n.id DESC`,
    [userId],
  );
  return rows;
};

// Visible means not trashed, and owned by the user or shared with them.
export const findVisibleNote = async (noteId, userId) => {
  const { rows } = await query(
    `SELECT n.id, n.title, n.body,
            n.meeting_at AS "meetingAt", n.duration_sec AS "durationSec", n.updated_at AS "updatedAt",
            owner.name AS "ownerName", n.user_id = $2 AS "isOwner"
     FROM notes n
     JOIN users owner ON owner.id = n.user_id
     WHERE n.id = $1 AND ${NOT_TRASHED}
       AND (n.user_id = $2
            OR EXISTS (SELECT 1 FROM note_shares s WHERE s.note_id = n.id AND s.user_id = $2))`,
    [noteId, userId],
  );
  return rows[0];
};

// A field that wasn't sent keeps its current value.
export const updateNote = (noteId, { title, body }) =>
  query(
    `UPDATE notes n
     SET title = COALESCE($2, title), body = COALESCE($3, body), updated_at = now()
     WHERE n.id = $1 AND ${NOT_TRASHED}`,
    [noteId, title, body],
  );

// False when another request trashed the note first.
export const moveNoteToTrash = async (noteId) => {
  const { rowCount } = await query(
    `INSERT INTO trash (user_id, note_id)
     SELECT user_id, id FROM notes WHERE id = $1
     ON CONFLICT (note_id) DO NOTHING`,
    [noteId],
  );
  return rowCount === 1;
};
