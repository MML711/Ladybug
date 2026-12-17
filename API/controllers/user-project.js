import pool from "../connect.js";

export const assignUser = async (req, res) => {
  const { projectId } = req.params;
  const { userId } = req.body; // The frontend calls this once per team member

  try {
    await pool.query(
      "INSERT INTO user_projects (project_id, user_id) VALUES ($1, $2)",
      [projectId, userId]
    );

    res
      .status(201)
      .json({ msg: `User ${userId} added to project ${projectId}` });
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ msg: "That user is already on the project's team" });
    }
    console.error(`Failed to add user ${userId} to project ${projectId}:`, err);
    res.status(400).json({ msg: "Unable to add the user to the team" });
  }
};

export const removeAllUsers = async (req, res) => {
  const { projectId } = req.params;

  try {
    await pool.query("DELETE FROM user_projects WHERE project_id = $1", [
      projectId,
    ]);

    res.status(202).json("Project team cleared");
  } catch (err) {
    console.error(`Failed to clear the team of project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to clear the team" });
  }
};

export const removeUser = async (req, res) => {
  const { projectId, userId } = req.params;

  try {
    await pool.query(
      "DELETE FROM user_projects WHERE project_id = $1 AND user_id = $2",
      [projectId, userId]
    );

    res.status(202).json("User removed from project");
  } catch (err) {
    console.error(`Failed to remove user ${userId} from project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to remove the user from the team" });
  }
};

export const getProjectUsers = async (req, res) => {
  const { projectId } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT user_id, first_name, last_name, phone, email, profile_picture FROM users JOIN user_projects ON (user_projects.user_id = users.id) WHERE project_id = $1 ORDER BY users.id",
      [projectId]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the team of project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to get the project's team" });
  }
};
