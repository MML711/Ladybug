import pool from "../connect.js";
import { MANAGER_ROLES } from "../roles.js";

export const createComment = async (req, res) => {
  const { ticketId } = req.params;
  const { comment } = req.body;
  const authorId = req.user;

  try {
    await pool.query(
      "INSERT INTO comments (author_id, ticket_id, comment) VALUES ($1, $2, $3)",
      [authorId, ticketId, comment]
    );

    res.status(201).json({ msg: `Comment on ticket ${ticketId} created` });
  } catch (err) {
    console.error(`Failed to add a comment to ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to add the comment" });
  }
};

export const getTicketComments = async (req, res) => {
  const { ticketId } = req.params;

  try {
    const { rows } = await pool.query(
      "SELECT comments.id, comments.ticket_id, comments.comment, comments.created_at, users.id AS author_id, users.first_name, users.last_name FROM comments JOIN users ON comments.author_id = users.id WHERE ticket_id = $1 ORDER BY comments.created_at",
      [ticketId]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the comments of ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to get the comments" });
  }
};

// Only the comment's author can edit it.
export const updateComment = async (req, res) => {
  const { commentId } = req.params;
  const { comment } = req.body;

  try {
    const { rowCount } = await pool.query(
      "UPDATE comments SET comment = $1 WHERE id = $2 AND author_id = $3",
      [comment, commentId, req.user]
    );

    if (rowCount === 0) {
      return res
        .status(403)
        .json({ msg: "You can only edit your own comments" });
    }

    res.status(201).json({ msg: `Comment ${commentId} updated successfully` });
  } catch (err) {
    console.error(`Failed to update comment ${commentId}:`, err);
    res.status(500).json({ msg: "Unable to update the comment" });
  }
};

// The comment's author, an admin or a project manager can delete it.
export const deleteComment = async (req, res) => {
  const { commentId } = req.params;

  try {
    const { rowCount } = await pool.query(
      `DELETE FROM comments
       WHERE id = $1
         AND (author_id = $2
              OR EXISTS (SELECT 1 FROM users WHERE id = $2 AND user_authority = ANY($3)))`,
      [commentId, req.user, MANAGER_ROLES]
    );

    if (rowCount === 0) {
      const found = await pool.query("SELECT 1 FROM comments WHERE id = $1", [
        commentId,
      ]);
      return found.rowCount === 0
        ? res.status(404).json({ msg: "Comment not found" })
        : res.status(403).json({ msg: "You can only delete your own comments" });
    }

    res.json({ msg: `Comment ${commentId} deleted` });
  } catch (err) {
    console.error(`Failed to delete comment ${commentId}:`, err);
    res.status(500).json({ msg: "Unable to delete the comment" });
  }
};
