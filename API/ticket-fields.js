// What a ticket's fields can hold. The app's ticket form
// (CLIENT/src/components/Forms/TicketFields.js) offers the same values.
export const TYPES = ["issue", "bug", "error", "feature request", "other"];
export const PRIORITIES = ["low", "medium", "high", "immediate"];
export const STATUSES = [
  "new",
  "open",
  "in progress",
  "resolved",
  "additional info required",
];

// The time estimate is in hours, stored as NUMERIC(6, 2).
const MAX_ESTIMATE = 9999.99;

// What's wrong with a ticket sent by the app, if anything.
export function ticketProblem({ title, description, type, priority, status, timeEstimate }) {
  if (typeof title !== "string" || !title.trim()) return "A ticket title is required";
  if (title.trim().length > 255) return "The title can be at most 255 characters";
  if (description != null && typeof description !== "string") {
    return "The description must be text";
  }
  if (!TYPES.includes(type)) return `The type must be one of: ${TYPES.join(", ")}`;
  if (!PRIORITIES.includes(priority)) {
    return `The priority must be one of: ${PRIORITIES.join(", ")}`;
  }
  if (!STATUSES.includes(status)) {
    return `The status must be one of: ${STATUSES.join(", ")}`;
  }
  const hours = Number(timeEstimate ?? 0);
  if (!Number.isFinite(hours) || hours < 0 || hours > MAX_ESTIMATE) {
    return `The time estimate must be between 0 and ${MAX_ESTIMATE} hours`;
  }
}
