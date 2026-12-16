const NO_CONNECTION = 'Serveri nuk po përgjigjet. Provoni përsëri pas pak.';

export class ApiError extends Error {
  constructor(message, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.fieldErrors = fieldErrors;
  }
}

export const apiRequest = async (path, { userId, method = 'GET', body } = {}) => {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(userId && { 'X-User-Id': userId }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => null);

  // Our API always answers with JSON, so anything else means it is down.
  const data = await response?.json().catch(() => null);
  if (!data) throw new ApiError(NO_CONNECTION);
  if (!response.ok) throw new ApiError(data.message, data.errors);

  return data;
};
