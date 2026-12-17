import { endSession } from "./session";

const BASE_URL = `${process.env.REACT_APP_SERVER_URL}/api`;

// Sends one request to the API and resolves with the fetch Response.
// - Adds the login token, unless signedIn is false (signing in and up).
// - Sends `body` as JSON.
// - If a signed-in request comes back 401, the session is over (it expired,
//   or the account was deleted): it ends the session, which reloads on the
//   sign-in page. The promise then never settles, so the page doesn't show
//   an error of its own while it goes.
function request(path, { method = "GET", body, signal, signedIn = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (signedIn) headers.token = localStorage.getItem("token");

  return fetch(BASE_URL + path, {
    method,
    headers,
    signal,
    body: body === undefined ? undefined : JSON.stringify(body),
  }).then((res) => {
    if (signedIn && res.status === 401) {
      endSession();
      return new Promise(() => {});
    }
    return res;
  });
}

const json = (res) => res.json();

// For callers that need the data itself: a failed request throws, with the
// API's message, instead of passing that message on as if it were the data.
const jsonOrThrow = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.msg || `Request failed (${res.status})`);
    err.status = res.status; // 403 and 404 can be told apart
    throw err;
  }
  return data;
};

// Each function returns either the parsed JSON or the Response itself. The
// Response is for callers that check response.ok, such as forms that must
// tell a failed save from a successful one.
const API = {
  // Sign-in and sign-up (no token yet)
  login: (userInfo) =>
    request("/auth/login", { method: "POST", body: userInfo, signedIn: false }),
  register: (userData) =>
    request("/auth/register", { method: "POST", body: userData, signedIn: false }),

  // Projects. Creating or editing one saves its team too: projectData is
  // { name, description, team }, team being a list of user ids.
  getProjects: () => request("/projects").then(json),
  getProject: (id, abortController) =>
    request(`/projects/${id}`, { signal: abortController?.signal }).then(jsonOrThrow),
  createProject: (projectData) =>
    request("/projects", { method: "POST", body: projectData }),
  updateProject: (projectId, projectData) =>
    request(`/projects/${projectId}`, { method: "PUT", body: projectData }),
  deleteProject: (projectId) => request(`/projects/${projectId}`, { method: "DELETE" }),

  // Project teams
  getProjectUsers: (projectId, abortController) =>
    request(`/userProjects/${projectId}`, { signal: abortController?.signal }).then(json),
  getAvailableUsers: (projectId, abortController) =>
    request(`/availableUsers/${projectId}`, { signal: abortController?.signal }).then(json),
  addTeamMember: (projectId, userId) =>
    request(`/userProjects/${projectId}`, { method: "POST", body: userId }),
  removeTeamMember: (projectId, userId) =>
    request(`/userProjects/${projectId}/${userId}`, { method: "DELETE" }),

  // Tickets
  getUserTickets: (abortController) =>
    request("/tickets", { signal: abortController?.signal }),
  getProjectTickets: (projectId, abortController) =>
    request(`/tickets/${projectId}`, { signal: abortController?.signal }).then(json),
  getTicket: (projectId, ticketId, abortController) =>
    request(`/tickets/${projectId}/${ticketId}`, { signal: abortController?.signal }).then(json),
  createTicket: (projectId, payload) =>
    request(`/tickets/${projectId}`, { method: "POST", body: payload }),
  updateTicket: (projectId, ticketId, payload) =>
    request(`/tickets/${projectId}/${ticketId}`, { method: "PUT", body: payload }),
  deleteTicket: (projectId, ticketId) =>
    request(`/tickets/${projectId}/${ticketId}`, { method: "DELETE" }),

  // Ticket assignees. They are saved with the ticket: createTicket and
  // updateTicket take them as `assignees`, a list of user ids.
  getDevAssignments: (ticketId, abortController) =>
    request(`/devAssignments/${ticketId}`, { signal: abortController?.signal }).then(json),

  // Comments
  getTicketComments: (ticketId, abortController) =>
    request(`/comments/${ticketId}`, { signal: abortController?.signal }).then(json),
  createComment: (ticketId, comment) =>
    request(`/comments/${ticketId}`, { method: "POST", body: comment }),
  deleteComment: (ticketId, commentId) =>
    request(`/comments/${ticketId}/${commentId}`, { method: "DELETE" }),

  // The signed-in user's own account
  getMe: (abortController) =>
    request("/users/me", { signal: abortController?.signal }).then(jsonOrThrow),
  updateMe: (details) => request("/users/me", { method: "PUT", body: details }),
  updateMyPhoto: (pic) =>
    request("/users/me/photo", { method: "PUT", body: pic }),
  changeMyPassword: (passwords) =>
    request("/users/me/password", { method: "PUT", body: passwords }),

  // Everyone (admins and project managers), and Administration (admins)
  getUsers: (abortController) =>
    request("/users", { signal: abortController?.signal }).then(json),
  updateUser: (userId, payload) =>
    request(`/users/${userId}`, { method: "PUT", body: payload }),
  removeUser: (userId) => request(`/users/${userId}`, { method: "DELETE" }),
};

export default API;
