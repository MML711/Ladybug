// The signed-in session lives in localStorage: the login token, the role, when
// the token expires, and the name and photo shown in the navbar.
const SESSION_KEYS = ["token", "auth", "expiration", "bug_user"];

// Forgets the session. Used by the Logout button.
export function clearSession() {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
}

// The role that decides which menus and buttons to show, as the API last
// said. The API checks the real role on every request.
export function rememberRole(role) {
  localStorage.setItem("auth", role);
}

// Swaps in a new login token, as after a password change. The expiry timer
// in App.js reads the new token's expiry when it next fires.
export function renewToken(token) {
  localStorage.setItem("token", token);
}

let ending = false;

// Ends a session the user didn't close themselves, then reloads on the sign-in
// page, which says why: "expired" when the 15 hours are up, "ended" when the
// API stops accepting the token (for example, the account was deleted).
// Reloading also clears everything the app was holding in memory.
export function endSession(reason = "ended") {
  if (ending) return; // several requests can fail at once
  ending = true;
  clearSession();
  window.location.assign(`/auth/login?session=${reason}`);
}
