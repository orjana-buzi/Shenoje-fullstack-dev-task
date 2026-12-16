// Everything a user loads sits under their id, so users never share cached data.
export const userKeys = {
  all: ['user'],
  list: (userId, name) => ['user', userId, 'list', name],
};
