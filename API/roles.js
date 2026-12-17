// The roles a user can have. New accounts are always developers, and only an
// admin can change a role.
export const ROLES = ["admin", "project manager", "developer"];

// Roles that run projects: they create, edit and delete projects, choose each
// project's team, and can delete anyone's tickets and comments.
export const MANAGER_ROLES = ["admin", "project manager"];
