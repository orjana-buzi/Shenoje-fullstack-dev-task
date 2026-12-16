import { AppError, badRequest, notFound } from '../errors.js';

const isClientError = ({ status }) => status >= 400 && status < 500;

const toAppError = (error) => {
  if (error instanceof AppError) return error;
  if (error.type === 'entity.parse.failed') return badRequest('Kërkesa nuk përmban JSON të vlefshëm.');
  if (error.type === 'entity.too.large') return badRequest('Kërkesa është shumë e madhe.');
  if (isClientError(error)) return badRequest('Kërkesa nuk është e vlefshme.');

  console.error(error);
  return new AppError(500, 'Ndodhi një gabim i papritur. Ju lutemi provoni përsëri.');
};

export const handleUnknownRoute = () => {
  throw notFound('Kjo adresë nuk ekziston.');
};

// Express needs all four arguments here.
export const handleError = (error, _req, res, _next) => {
  const { status, message, fieldErrors } = toAppError(error);
  res.status(status).json({ success: false, message, errors: fieldErrors });
};
