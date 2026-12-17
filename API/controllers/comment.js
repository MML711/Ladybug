import pool from "../connect.js";
import { isId } from "../http.js";

// A comment is text with something in it.
const isComment = (comment) => typeof comment === "string" && comment.trim() !== "";

export const createComment = async (req, res) => {
  const { ticketId } = req.params;
  const { comment } = req.body;
  const authorId = req.user;

  if (!isComment(comment)) {
    return res.status(400).json({ msg: "A comment can't be empty" });
  }

  try {
    await pool.query(
      "INSERT INTO comments (author_id, ticket_id, comment) VALUES ($1, $2, $3)",
      [authorId, ticketId, comment.trim()]
    );

    res.status(201).json({ msg: `Comment on ticket ${ticketId} created` });
  } catch (err) {
    console.error(`Failed to add a comment to ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to add the comment" });
  }
};

// A ticket's comments. can_delete says whether the user may delete each one:
// its author or one of the project's managers (req.project.canManage).
export const getTicketComments = async (req, res) => {
  const { ticketId } = req.params;

  try {
    const { rows } = await pool.query(
      `SELECT comments.id, comments.ticket_id, comments.comment, comments.created_at, users.id AS author_id, users.first_name, users.last_name,
              (comments.author_id = $2 OR $3::boolean) AS can_delete
       FROM comments JOIN users ON comments.author_id = users.id WHERE ticket_id = $1 ORDER BY comments.created_at`,
      [ticketId, req.user, req.project.canManage]
    );

    res.json(rows);
  } catch (err) {
    console.error(`Failed to get the comments of ticket ${ticketId}:`, err);
    res.status(500).json({ msg: "Unable to get the comments" });
  }
};

// Only the comment's author can edit it. The comment must be on the ticket
// in the URL.
export const updateComment = async (req, res) => {
  const { ticketId, commentId } = req.params;
  const { comment } = req.body;

  if (!isComment(comment)) {
    return res.status(400).json({ msg: "A comment can't be empty" });
  }
  if (!isId(commentId)) return res.status(404).json({ msg: "Comment not found" });

  try {
    const { rowCount } = await pool.query(
      "UPDATE comments SET comment = $1 WHERE id = $2 AND ticket_id = $3 AND author_id = $4",
      [comment.trim(), commentId, ticketId, req.user]
    );

    if (rowCount === 0) {
      const found = await pool.query(
        "SELECT 1 FROM comments WHERE id = $1 AND ticket_id = $2",
        [commentId, ticketId]
      );
      return found.rowCount === 0
        ? res.status(404).json({ msg: "Comment not found" })
        : res.status(403).json({ msg: "You can only edit your own comments" });
    }

    res.status(201).json({ msg: `Comment ${commentId} updated successfully` });
  } catch (err) {
    console.error(`Failed to update comment ${commentId}:`, err);
    res.status(500).json({ msg: "Unable to update the comment" });
  }
};

// The comment's author or one of the project's managers can delete it.
export const deleteComment = async (req, res) => {
  const { ticketId, commentId } = req.params;

  if (!isId(commentId)) return res.status(404).json({ msg: "Comment not found" });

  try {
    const { rowCount } = await pool.query(
      "DELETE FROM comments WHERE id = $1 AND ticket_id = $2 AND (author_id = $3 OR $4::boolean)",
      [commentId, ticketId, req.user, req.project.canManage]
    );

    if (rowCount === 0) {
      const found = await pool.query(
        "SELECT 1 FROM comments WHERE id = $1 AND ticket_id = $2",
        [commentId, ticketId]
      );
      return found.rowCount === 0
        ? res.status(404).json({ msg: "Comment not found" })
        : res.status(403).json({ msg: "Only the comment's author and the project's managers can delete it" });
    }

    res.json({ msg: `Comment ${commentId} deleted` });
  } catch (err) {
    console.error(`Failed to delete comment ${commentId}:`, err);
    res.status(500).json({ msg: "Unable to delete the comment" });
  }
};
