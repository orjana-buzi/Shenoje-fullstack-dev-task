import { z } from 'zod';
import { badRequest, noteNotFound } from './errors.js';

const MAX_POSTGRES_INTEGER = 2_147_483_647;
const NO_NULL_CHARACTER = /^[^\0]*$/; // Postgres can't store it.

// Number() would also accept "1e1" and "0x1".
const positiveIntegerSchema = z.string().regex(/^[1-9]\d*$/);

export const isPositiveInteger = (value) => positiveIntegerSchema.safeParse(value).success;

// Postgres throws on anything bigger.
export const fitsInteger = (value) => Number(value) <= MAX_POSTGRES_INTEGER;

export const parseNoteId = (value) => {
  if (!isPositiveInteger(value)) throw badRequest('Numri i shënimit nuk është i vlefshëm.');
  if (!fitsInteger(value)) throw noteNotFound();
  return Number(value);
};

const NOTHING_TO_SAVE = 'Dërgoni titullin ose përmbajtjen e shënimit.';

const noteChangesSchema = z
  .object(
    {
      title: z
        .string({ invalid_type_error: 'Titulli duhet të jetë tekst.' })
        .trim()
        .min(1, 'Titulli nuk mund të jetë bosh.')
        .max(200, 'Titulli mund të ketë deri në 200 karaktere.')
        .regex(NO_NULL_CHARACTER, 'Titulli ka një karakter të palejuar.')
        .optional(),
      body: z
        .string({ invalid_type_error: 'Përmbajtja duhet të jetë tekst.' })
        .max(50_000, 'Përmbajtja mund të ketë deri në 50.000 karaktere.')
        .regex(NO_NULL_CHARACTER, 'Përmbajtja ka një karakter të palejuar.')
        .optional(),
    },
    { required_error: NOTHING_TO_SAVE, invalid_type_error: NOTHING_TO_SAVE },
  )
  .strict('Mund të ndryshoni vetëm titullin dhe përmbajtjen.')
  .refine(({ title, body }) => title !== undefined || body !== undefined, NOTHING_TO_SAVE);

export const parseNoteChanges = (input) => {
  const { success, data, error } = noteChangesSchema.safeParse(input);
  if (success) return data;

  const fieldErrors = {};
  for (const { path, message } of error.issues) {
    if (path.length) fieldErrors[path[0]] ??= message;
  }
  throw badRequest(error.issues[0].message, fieldErrors);
};
