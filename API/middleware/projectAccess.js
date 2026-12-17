import pool from "../connect.js";
import { isId } from "../http.js";

// Who can do what with a project:
//   - Admins: everything, in every project.
//   - The project's team: see the project, its team, tickets and comments,
//     and work on its tickets.
//   - Project managers on the team: also manage the project.
//   - Anyone else: nothing. Its URLs answer 403, so knowing or guessing an id
//     is no way in.

// The project a request is about, from its URL: /:projectId, /:id (projects),
// or the ticket's project for /:ticketId. If the URL names a project and a
// ticket, the ticket must belong to that project.
async function projectFromUrl(params) {
  const projectId = params.projectId ?? params.id;

  if (params.ticketId !== undefined) {
    if (!isId(params.ticketId) || (projectId !== undefined && !isId(projectId))) {
      return { missing: "Ticket not found" };
    }
    const { rows } = await pool.query(
      "SELECT project_id FROM tickets WHERE id = $1",
      [params.ticketId]
    );
    const ticket = rows[0];
    if (!ticket || (projectId !== undefined && ticket.project_id !== Number(projectId))) {
      return { missing: "Ticket not found" };
    }
    return { projectId: ticket.project_id };
  }

  return isId(projectId)
    ? { projectId: Number(projectId) }
    : { missing: "Project not found" };
}

// Lets the request through only if the signed-in user may see the project:
// an admin, or someone on its team. With { manage: true }, only if they may
// also manage it: an admin, or a project manager on its team.
// Use after `authorization`. Puts { id, canManage } on req.project.
export const projectAccess =
  ({ manage = false } = {}) =>
  async (req, res, next) => {
    try {
      const { projectId, missing } = await projectFromUrl(req.params);
      if (missing) return res.status(404).json({ msg: missing });

      const { rows } = await pool.query(
        `SELECT EXISTS (SELECT 1 FROM projects WHERE id = $1) AS found,
                EXISTS (SELECT 1 FROM user_projects WHERE project_id = $1 AND user_id = $2) AS on_team`,
        [projectId, req.user]
      );
      const { found, on_team } = rows[0];
      const isAdmin = req.role === "admin";

      if (!found) return res.status(404).json({ msg: "Project not found" });
      if (!isAdmin && !on_team) {
        return res.status(403).json({ msg: "You're not on this project's team" });
      }

      const canManage = isAdmin || (on_team && req.role === "project manager");
      if (manage && !canManage) {
        return res
          .status(403)
          .json({ msg: "Only this project's managers can do that" });
      }

      req.project = { id: projectId, canManage };
      next();
    } catch (err) {
      console.error("Project access check failed:", err);
      res.status(500).json({ msg: "Could not check your access to the project" });
    }
  };

export const projectMember = projectAccess();
export const projectManager = projectAccess({ manage: true });

// SQL that keeps only the projects the user ($1, with role $2) may see.
// `column` is the project id column in the query using it.
export const visibleTo = (column) =>
  `($2 = 'admin' OR EXISTS (SELECT 1 FROM user_projects WHERE user_projects.project_id = ${column} AND user_projects.user_id = $1))`;
