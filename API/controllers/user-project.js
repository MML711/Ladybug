import pool, { transaction } from "../connect.js";
import { HttpError, isId, sendError } from "../http.js";

// Takes a person off a project's tickets. Called when they leave its team,
// so no one stays assigned to a project they can no longer see.
const UNASSIGN_FROM_PROJECT =
  "DELETE FROM dev_assignments WHERE user_id = ANY($2) AND ticket_id IN (SELECT id FROM tickets WHERE project_id = $1)";

// Makes a project's team exactly `userIds`, inside a transaction (`client`).
// Used when a project is created or edited, so the project and its team are
// saved together.
export async function setTeam(client, projectId, userIds) {
  const { rows } = await client.query(
    "SELECT id FROM users WHERE id = ANY($1)",
    [userIds]
  );
  if (rows.length !== userIds.length) {
    throw new HttpError(400, "Some of the people picked no longer exist");
  }

  const { rows: leaving } = await client.query(
    "DELETE FROM user_projects WHERE project_id = $1 AND user_id <> ALL($2) RETURNING user_id",
    [projectId, userIds]
  );
  await client.query(UNASSIGN_FROM_PROJECT, [
    projectId,
    leaving.map((row) => row.user_id),
  ]);
  await client.query(
    "INSERT INTO user_projects (project_id, user_id) SELECT $1, unnest($2::int[]) ON CONFLICT DO NOTHING",
    [projectId, userIds]
  );
}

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

// Takes one person off the team, and off the project's tickets.
export const removeUser = async (req, res) => {
  const { projectId, userId } = req.params;

  if (!isId(userId)) {
    return res.status(404).json({ msg: "That person isn't on the team" });
  }

  try {
    await transaction(async (client) => {
      await client.query(
        "DELETE FROM user_projects WHERE project_id = $1 AND user_id = $2",
        [projectId, userId]
      );
      await client.query(UNASSIGN_FROM_PROJECT, [projectId, [userId]]);
    });

    res.status(202).json("User removed from project");
  } catch (err) {
    sendError(
      res,
      err,
      `Failed to remove user ${userId} from project ${projectId}`,
      "Unable to remove the user from the team"
    );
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
