import pool from "../connect.js";
import { MANAGER_ROLES } from "../roles.js";

export const createTicket = async (req, res) => {
  const { projectId } = req.params;
  const authorId = req.user;
  const { title, description, priority, type, status, timeEstimate } = req.body;

  try {
    const { rows } = await pool.query(
      "INSERT INTO tickets (title, project_id, description, author_id, priority, type, status, time_estimate) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
      [
        title,
        projectId,
        description,
        authorId,
        priority,
        type,
        status,
        timeEstimate,
      ]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error(`Failed to create ticket "${title}":`, err);
    res.status(500).json({ msg: "Unable to create the ticket" });
  }
};

export const getProjectTickets = async (req, res) => {
  const { projectId } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT tickets.id, tickets.title, tickets.description, users.id AS user_id, users.first_name, users.last_name FROM tickets JOIN users ON tickets.author_id = users.id WHERE project_id = $1 ORDER BY tickets.created_at DESC, tickets.id DESC",
      [projectId]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the tickets of project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to get the project's tickets" });
  }
};

// Tickets opened by the signed-in user, across all projects.
export const getUserTickets = async (req, res) => {
  const userId = req.user;

  try {
    const { rows } = await pool.query(
      "SELECT tickets.id, tickets.title, tickets.description, tickets.priority, tickets.status, tickets.type, tickets.time_estimate, tickets.created_at, projects.id AS project_id, projects.name AS project_name FROM tickets JOIN projects ON tickets.project_id = projects.id WHERE tickets.author_id = $1 ORDER BY tickets.created_at DESC, tickets.id DESC",
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the tickets of user ${userId}:`, err);
    res.status(500).json({ msg: "Unable to get your tickets" });
  }
};

export const updateTicket = async (req, res) => {
  const { ticketId } = req.params;
  const { title, description, priority, type, status, timeEstimate } = req.body;

  try {
    const { rowCount } = await pool.query(
      "UPDATE tickets SET (title, description, priority, type, status, time_estimate) = ($1, $2, $3, $4, $5, $6) WHERE id = $7",
      [title, description, priority, type, status, timeEstimate, ticketId]
    );

    if (rowCount === 0) {
      return res.status(404).json({ msg: "Ticket not found" });
    }

    res.status(201).json({ msg: `Ticket ${ticketId} updated successfully` });
  } catch (err) {
    console.error(`Failed to update ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to update the ticket" });
  }
};

// The ticket's author, an admin or a project manager can delete it.
export const deleteTicket = async (req, res) => {
  const { ticketId } = req.params;

  try {
    // Its assignments, comments and history are deleted with it
    // (ON DELETE CASCADE in db/schema.sql).
    const { rowCount } = await pool.query(
      `DELETE FROM tickets
       WHERE id = $1
         AND (author_id = $2
              OR EXISTS (SELECT 1 FROM users WHERE id = $2 AND user_authority = ANY($3)))`,
      [ticketId, req.user, MANAGER_ROLES]
    );

    if (rowCount === 0) {
      const found = await pool.query("SELECT 1 FROM tickets WHERE id = $1", [
        ticketId,
      ]);
      return found.rowCount === 0
        ? res.status(404).json({ msg: "Ticket not found" })
        : res.status(403).json({ msg: "You can only delete your own tickets" });
    }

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
      "SELECT tickets.id, tickets.title, tickets.description, tickets.priority, tickets.status, tickets.type, tickets.time_estimate, users.first_name, users.last_name FROM tickets JOIN users ON tickets.author_id = users.id WHERE tickets.id = $1",
      [ticketId]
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
