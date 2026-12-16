// Errors with a message we can show to the user.
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

export const badRequest = (message) => new AppError(400, message);
export const unauthorized = (message) => new AppError(401, message);
export const notFound = (message) => new AppError(404, message);
