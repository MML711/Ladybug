import pool from "../connect.js";

export const getAll = async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM projects ORDER BY id");

    res.json(rows);
  } catch (err) {
    console.error("Failed to get projects:", err);
    res.status(500).json({ msg: "Unable to get projects" });
  }
};

export const getProject = async (req, res) => {
  const { id } = req.params;

  try {
    const { rows } = await pool.query("SELECT * FROM projects WHERE id = $1", [
      id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Project not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(`Failed to get project ${id}:`, err);
    res.status(500).json({ msg: "Unable to get the project" });
  }
};

export const createProject = async (req, res) => {
  const { name, description } = req.body;

  try {
    const { rows } = await pool.query(
      "INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING id",
      [name, description]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Failed to create project:", err);
    res.status(500).json({ msg: "Unable to create the project" });
  }
};

// Deletes a project and everything in it, in one transaction: either all of
// it is deleted or none of it is.
export const deleteProject = async (req, res) => {
  const projectId = req.params.id;
  let client;

  try {
    client = await pool.connect();
    await client.query("BEGIN");

    await client.query(
      "DELETE FROM dev_assignments WHERE ticket_id IN (SELECT id FROM tickets WHERE project_id = $1)",
      [projectId]
    );
    await client.query(
      "DELETE FROM ticket_history WHERE ticket_id IN (SELECT id FROM tickets WHERE project_id = $1)",
      [projectId]
    );
    await client.query(
      "DELETE FROM comments WHERE ticket_id IN (SELECT id FROM tickets WHERE project_id = $1)",
      [projectId]
    );
    await client.query("DELETE FROM tickets WHERE project_id = $1", [
      projectId,
    ]);
    await client.query("DELETE FROM user_projects WHERE project_id = $1", [
      projectId,
    ]);
    const { rowCount } = await client.query(
      "DELETE FROM projects WHERE id = $1",
      [projectId]
    );

    await client.query("COMMIT");

    if (rowCount === 0) {
      return res.status(404).json({ msg: "Project not found" });
    }

    res.json({
      msg: `Project ${projectId} and its tickets and team were deleted`,
    });
  } catch (err) {
    if (client) await client.query("ROLLBACK").catch(() => {});
    console.error(`Failed to delete project ${projectId}:`, err);
    res.status(500).json({ msg: "Unable to delete the project" });
  } finally {
    if (client) client.release();
  }
};

export const updateProject = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const { rowCount } = await pool.query(
      "UPDATE projects SET (name, description) = ($1, $2) WHERE id = $3",
      [name, description, id]
    );

    if (rowCount === 0) {
      return res.status(404).json({ msg: "Project not found" });
    }

    res.json(`Project: ${name} updated successfully`);
  } catch (err) {
    console.error(`Failed to update project ${id}:`, err);
    res.status(500).json({ msg: "Unable to update the project" });
  }
};
