import pool from "../connect.js";

// Users who aren't on the project's team yet.
export const getAvailableUsers = async (req, res) => {
  const { projectId } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT id, email, first_name, last_name FROM users AS U WHERE NOT EXISTS (SELECT user_id FROM user_projects AS UP WHERE UP.user_id = U.id AND UP.project_id = $1) ORDER BY id",
      [projectId]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the users available for project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to get the available users" });
  }
};
