import pool from "../connect.js";

export const assignDev = async (req, res) => {
  const { ticketId } = req.params;
  const { devId } = req.body; // The frontend calls this once per developer

  try {
    await pool.query(
      "INSERT INTO dev_assignments (ticket_id, user_id) VALUES ($1, $2)",
      [ticketId, devId]
    );

    res
      .status(201)
      .json({ msg: `User ${devId} assigned to ticket ${ticketId}` });
  } catch (err) {
    console.error(`Failed to assign user ${devId} to ticket ${ticketId}:`, err);
    res.status(400).json({ msg: "Unable to assign the developer" });
  }
};

// Removes one assignment. `devId` in the body is the assignment's id.
export const removeDev = async (req, res) => {
  const { devId } = req.body;

  try {
    await pool.query("DELETE FROM dev_assignments WHERE id = $1", [devId]);

    res.json("User removed from ticket");
  } catch (err) {
    console.error(`Failed to remove assignment ${devId}:`, err);
    res.status(500).json({ msg: "Unable to remove the assignment" });
  }
};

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

export const removeAllDevs = async (req, res) => {
  const { ticketId } = req.params;

  try {
    await pool.query("DELETE FROM dev_assignments WHERE ticket_id = $1", [
      ticketId,
    ]);

    res.status(204).end();
  } catch (err) {
    console.error(`Failed to unassign the developers on ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to unassign the developers" });
  }
};
