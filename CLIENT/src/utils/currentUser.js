// Who is signed in, as far as the UI is concerned. These only decide which
// buttons to show: the API checks the real role on every request.

const MANAGER_ROLES = ["admin", "project manager"];

// The role saved at login: "admin", "project manager" or "developer".
export const getRole = () => localStorage.getItem("auth");

// Admins and project managers manage projects and teams, and can delete
// anyone's tickets and comments.
export const isManager = () => MANAGER_ROLES.includes(getRole());

// What the login token (a JWT) says about the session. Reading it needs no
// secret; only the API can check that the token is genuine.
const tokenPayload = () => {
  try {
    const payload = localStorage.getItem("token").split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
};

// The signed-in user's id.
export const getUserId = () => tokenPayload()?.user ?? null;

// When the token expires, in milliseconds since 1970 (0 if it can't be read).
export const getTokenExpiry = () => (tokenPayload()?.exp ?? 0) * 1000;
