import { query } from '../db.js';
import { unauthorized } from '../errors.js';
import { fitsInteger, isPositiveInteger } from '../validation.js';

const findUser = async (id) => {
  if (!isPositiveInteger(id) || !fitsInteger(id)) return undefined;

  const { rows } = await query('SELECT id, name, email FROM users WHERE id = $1', [id]);
  return rows[0];
};

// Fake auth: we trust the header, but the user must exist.
export const requireUser = async (req, _res, next) => {
  const userId = req.header('X-User-Id');
  if (!userId) throw unauthorized('Zgjidhni një përdorues për të vazhduar.');

  const user = await findUser(userId);
  if (!user) throw unauthorized('Ky përdorues nuk ekziston.');

  req.user = user;
  next();
};
