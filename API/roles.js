// The roles a user can have. New accounts are always developers, and only an
// admin can change a role.
export const ROLES = ["admin", "project manager", "developer"];

// Roles that can create projects. Admins manage every project; a project
// manager manages the projects whose team they're on: edits and deletes them,
// chooses their team, and edits or deletes any of their tickets and comments.
// See middleware/projectAccess.js.
export const MANAGER_ROLES = ["admin", "project manager"];
