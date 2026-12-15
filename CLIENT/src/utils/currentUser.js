// Who is signed in, as far as the UI is concerned. These only decide which
// buttons to show: the API checks the real role on every request.

const MANAGER_ROLES = ["admin", "project manager"];

// The role saved at login: "admin", "project manager" or "developer".
export const getRole = () => localStorage.getItem("auth");

// Admins and project managers manage projects and teams, and can delete
// anyone's tickets and comments.
export const isManager = () => MANAGER_ROLES.includes(getRole());

// The signed-in user's id, read from the login token (a JWT).
export const getUserId = () => {
  try {
    const payload = localStorage.getItem("token").split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json).user;
  } catch {
    return null;
  }
};
