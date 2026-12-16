// Everything a user loads sits under their id, so users never share cached data.
export const userKeys = {
  all: ['user'],
  lists: (userId) => ['user', userId, 'list'],
  list: (userId, name) => ['user', userId, 'list', name],
  bulkTrash: (userId) => ['user', userId, 'bulkTrash'],
  note: (userId, noteId) => ['user', userId, 'note', noteId],
};
