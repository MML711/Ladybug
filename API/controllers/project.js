import pool, { transaction } from "../connect.js";
import { HttpError, sendError, toIdList } from "../http.js";
import { setTeam } from "./user-project.js";
import { visibleTo } from "../middleware/projectAccess.js";

// Whether the user ($1, with role $2) may manage the project in the row:
// an admin, or a project manager on its team. The app shows the project's
// Edit and Delete buttons by it.
const CAN_MANAGE = `($2 = 'admin' OR ($2 = 'project manager' AND EXISTS (
  SELECT 1 FROM user_projects WHERE user_projects.project_id = projects.id AND user_projects.user_id = $1)))`;

// How many of a project's tickets are still open: any status but "resolved"
// (the statuses are in ticket-fields.js).
const OPEN_TICKETS = `(SELECT count(*)::int FROM tickets
  WHERE tickets.project_id = projects.id AND tickets.status <> 'resolved')`;

// The projects whose team you're on, with how many tickets each has open.
// Admins see every project.
export const getAll = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT projects.*, ${CAN_MANAGE} AS can_manage, ${OPEN_TICKETS} AS open_tickets FROM projects
       WHERE ${visibleTo("projects.id")} ORDER BY id`,
      [req.user, req.role]
    );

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

    // Worked out by the projectMember check on the route.
    res.json({ ...rows[0], can_manage: req.project.canManage });
  } catch (err) {
    console.error(`Failed to get project ${id}:`, err);
    res.status(500).json({ msg: "Unable to get the project" });
  }
};

// What's wrong with a project's name, description and team, if anything.
// `team` is optional when editing; when given, it is a list of user ids.
function projectProblem({ name, description }, team, teamIds) {
  if (typeof name !== "string" || !name.trim()) return "A project name is required";
  if (name.trim().length > 255) return "The project name can be at most 255 characters";
  if (description != null && typeof description !== "string") {
    return "The description must be text";
  }
  if (team !== undefined && !teamIds) return "The team must be a list of user ids";
}

// Creates a project and its team (`team`, a list of user ids) together.
// A project manager who creates a project is always on its team, since they
// can only manage projects they're on. Admins manage every project anyway.
export const createProject = async (req, res) => {
  const { name, description = "", team = [] } = req.body;
  const teamIds = toIdList(team);
  const problem = projectProblem(req.body, team, teamIds);
  if (problem) return res.status(400).json({ msg: problem });
  if (req.role === "project manager" && !teamIds.includes(req.user)) {
    teamIds.push(req.user);
  }

  try {
    const project = await transaction(async (client) => {
      const { rows } = await client.query(
        "INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING id",
        [name.trim(), description]
      );
      await setTeam(client, rows[0].id, teamIds);
      return rows[0];
    });

    res.status(201).json(project);
  } catch (err) {
    sendError(res, err, "Failed to create project", "Unable to create the project");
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

// Edits a project and, if `team` is given, replaces its team, together.
export const updateProject = async (req, res) => {
  const { id } = req.params;
  const { name, description = "", team } = req.body;
  const teamIds = team === undefined ? undefined : toIdList(team);
  const problem = projectProblem(req.body, team, teamIds);
  if (problem) return res.status(400).json({ msg: problem });

  try {
    await transaction(async (client) => {
      const { rowCount } = await client.query(
        "UPDATE projects SET (name, description) = ($1, $2) WHERE id = $3",
        [name.trim(), description, id]
      );
      if (rowCount === 0) throw new HttpError(404, "Project not found");
      if (teamIds) await setTeam(client, id, teamIds);
    });

    res.json({ msg: `Project ${name.trim()} updated` });
  } catch (err) {
    sendError(res, err, `Failed to update project ${id}`, "Unable to update the project");
  }
};
