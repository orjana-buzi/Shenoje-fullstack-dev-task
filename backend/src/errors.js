// Errors with a message we can show to the user.
export class AppError extends Error {
  constructor(status, message, fieldErrors) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const badRequest = (message, fieldErrors) => new AppError(400, message, fieldErrors);
export const unauthorized = (message) => new AppError(401, message);
export const forbidden = (message) => new AppError(403, message);
export const notFound = (message) => new AppError(404, message);
export const noteNotFound = () => notFound('Shënimi nuk u gjet.');
