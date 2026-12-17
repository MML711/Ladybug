// Helpers for handling requests: errors to send back, and checks on ids.
// An error to send to the client as it is: an HTTP status and a message.
// Thrown inside a transaction, it also undoes the transaction.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Sends an HttpError as it is. Anything else is unexpected: it is logged
// with `what` failed, and the client gets a 500 with `fallback`.
export function sendError(res, err, what, fallback) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ msg: err.message });
  }
  console.error(`${what}:`, err);
  res.status(500).json({ msg: fallback });
}

// A database id: a whole number from 1 to PostgreSQL's largest integer.
export const isId = (value) =>
  /^\d+$/.test(String(value)) && Number(value) >= 1 && Number(value) <= 2147483647;

// A list of user ids, such as a team or a ticket's assignees, as numbers and
// without repeats. Undefined if it isn't one.
export const toIdList = (value) =>
  Array.isArray(value) && value.every(isId)
    ? [...new Set(value.map(Number))]
    : undefined;
