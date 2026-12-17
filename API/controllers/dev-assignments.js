import pool from "../connect.js";

// Who is assigned to a ticket. Assignees are set with the ticket itself, when
// it is created or edited (see ticket.js).
export const getAssignedDevs = async (req, res) => {
  const { ticketId } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT user_id, first_name, last_name, phone, email FROM users JOIN dev_assignments ON (dev_assignments.user_id = users.id) WHERE ticket_id = $1",
      [ticketId]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the developers on ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to get the assigned developers" });
  }
};
