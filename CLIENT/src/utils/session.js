// The signed-in session lives in localStorage: the login token, the role, when
// the token expires, and the name and photo shown in the navbar.
const SESSION_KEYS = ["token", "auth", "expiration", "bug_user"];

// Forgets the session. Used by the Logout button.
export function clearSession() {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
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
