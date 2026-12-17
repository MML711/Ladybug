import pool, { transaction } from "../connect.js";
import { HttpError, sendError, toIdList } from "../http.js";
import { ticketProblem } from "../ticket-fields.js";
import { visibleTo } from "../middleware/projectAccess.js";

// Who may change a ticket, for the ticket in the row. $2 is the user and $3
// whether they manage its project (req.project.canManage).
//   - Edit: its author, its assignees, and the project's managers.
//   - Delete: its author and the project's managers.
// The app shows a ticket's Edit and Delete by these, and the API checks them.
const CAN_EDIT = `(tickets.author_id = $2 OR $3::boolean OR EXISTS (
  SELECT 1 FROM dev_assignments WHERE dev_assignments.ticket_id = tickets.id AND dev_assignments.user_id = $2))`;
const CAN_DELETE = "(tickets.author_id = $2 OR $3::boolean)";

// Checks a ticket sent by the app, and its assignees (`assignees`, a list of
// user ids, optional). Returns the problem to send back, if any.
function checkTicket(body) {
  const problem = ticketProblem(body);
  if (problem) return { problem };
  if (body.assignees === undefined) return { assignees: undefined };
  const assignees = toIdList(body.assignees);
  return assignees
    ? { assignees }
    : { problem: "The assignees must be a list of user ids" };
}

// Makes a ticket's assignees exactly `userIds`, inside a transaction
// (`client`). Only people on the project's team can be assigned.
async function setAssignees(client, ticketId, projectId, userIds) {
  await client.query("DELETE FROM dev_assignments WHERE ticket_id = $1", [ticketId]);
  const { rowCount } = await client.query(
    "INSERT INTO dev_assignments (ticket_id, user_id) SELECT $1, user_id FROM user_projects WHERE project_id = $2 AND user_id = ANY($3)",
    [ticketId, projectId, userIds]
  );
  if (rowCount !== userIds.length) {
    throw new HttpError(400, "Only people on the project's team can be assigned");
  }
}

// Creates a ticket and its assignees together.
export const createTicket = async (req, res) => {
  const { projectId } = req.params;
  const { title, description, priority, type, status, timeEstimate = 0 } = req.body;
  const { problem, assignees = [] } = checkTicket(req.body);
  if (problem) return res.status(400).json({ msg: problem });

  try {
    const ticket = await transaction(async (client) => {
      const { rows } = await client.query(
        "INSERT INTO tickets (title, project_id, description, author_id, priority, type, status, time_estimate) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
        [title.trim(), projectId, description, req.user, priority, type, status, timeEstimate]
      );
      await setAssignees(client, rows[0].id, projectId, assignees);
      return rows[0];
    });

    res.status(201).json(ticket);
  } catch (err) {
    sendError(res, err, `Failed to create ticket "${title}"`, "Unable to create the ticket");
  }
};

export const getProjectTickets = async (req, res) => {
  const { projectId } = req.params;

  try {
    const { rows } = await pool.query(
      `SELECT tickets.id, tickets.title, tickets.description, tickets.created_at, users.id AS user_id, users.first_name, users.last_name,
              ${CAN_EDIT} AS can_edit, ${CAN_DELETE} AS can_delete
       FROM tickets JOIN users ON tickets.author_id = users.id
       WHERE project_id = $1 ORDER BY tickets.created_at DESC, tickets.id DESC`,
      [projectId, req.user, req.project.canManage]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the tickets of project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to get the project's tickets" });
  }
};

// Tickets opened by the signed-in user, in the projects they can still see.
export const getUserTickets = async (req, res) => {
  const userId = req.user;

  try {
    const { rows } = await pool.query(
      `SELECT tickets.id, tickets.title, tickets.description, tickets.priority, tickets.status, tickets.type, tickets.time_estimate, tickets.created_at, projects.id AS project_id, projects.name AS project_name FROM tickets JOIN projects ON tickets.project_id = projects.id WHERE tickets.author_id = $1 AND ${visibleTo("tickets.project_id")} ORDER BY tickets.created_at DESC, tickets.id DESC`,
      [userId, req.role]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the tickets of user ${userId}:`, err);
    res.status(500).json({ msg: "Unable to get your tickets" });
  }
};

// Edits a ticket and, if `assignees` is given, replaces them, together.
// The ticket must belong to the project in the URL (checked by projectMember).
export const updateTicket = async (req, res) => {
  const { projectId, ticketId } = req.params;
  const { title, description, priority, type, status, timeEstimate = 0 } = req.body;
  const { problem, assignees } = checkTicket(req.body);
  if (problem) return res.status(400).json({ msg: problem });

  try {
    await transaction(async (client) => {
      const { rows } = await client.query(
        `SELECT ${CAN_EDIT} AS can_edit FROM tickets WHERE id = $1`,
        [ticketId, req.user, req.project.canManage]
      );
      if (rows.length === 0) throw new HttpError(404, "Ticket not found");
      if (!rows[0].can_edit) {
        throw new HttpError(403, "Only the ticket's author, its assignees and the project's managers can edit it");
      }

      const { rowCount } = await client.query(
        "UPDATE tickets SET (title, description, priority, type, status, time_estimate) = ($1, $2, $3, $4, $5, $6) WHERE id = $7 AND project_id = $8",
        [title.trim(), description, priority, type, status, timeEstimate, ticketId, projectId]
      );
      if (rowCount === 0) throw new HttpError(404, "Ticket not found");
      if (assignees) await setAssignees(client, ticketId, projectId, assignees);
    });

    res.json({ msg: `Ticket ${ticketId} updated` });
  } catch (err) {
    sendError(res, err, `Failed to update ticket ${ticketId}`, "Unable to update the ticket");
  }
};

// The ticket's author or one of the project's managers can delete it.
export const deleteTicket = async (req, res) => {
  const { ticketId } = req.params;

  try {
    const { rows } = await pool.query(
      `SELECT ${CAN_DELETE} AS can_delete FROM tickets WHERE id = $1`,
      [ticketId, req.user, req.project.canManage]
    );
    if (rows.length === 0) return res.status(404).json({ msg: "Ticket not found" });
    if (!rows[0].can_delete) {
      return res.status(403).json({
        msg: "Only the ticket's author and the project's managers can delete it",
      });
    }

    // Its assignments, comments and history are deleted with it
    // (ON DELETE CASCADE in db/schema.sql).
    await pool.query("DELETE FROM tickets WHERE id = $1", [ticketId]);

    res.json({ msg: `Ticket ${ticketId} deleted` });
  } catch (err) {
    console.error(`Failed to delete ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to delete the ticket" });
  }
};

export const getTicket = async (req, res) => {
  const { ticketId } = req.params;

  try {
    const { rows } = await pool.query(
      `SELECT tickets.id, tickets.title, tickets.description, tickets.priority, tickets.status, tickets.type, tickets.time_estimate, tickets.created_at, users.first_name, users.last_name,
              ${CAN_EDIT} AS can_edit, ${CAN_DELETE} AS can_delete
       FROM tickets JOIN users ON tickets.author_id = users.id WHERE tickets.id = $1`,
      [ticketId, req.user, req.project.canManage]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Ticket not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(`Failed to get ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to get the ticket" });
  }
};
