import express from "express";
import {
  createComment,
  deleteComment,
  getTicketComments,
  updateComment,
} from "../controllers/comment.js";
import { authorization } from "../middleware/authorization.js";
import { projectMember } from "../middleware/projectAccess.js";

const router = express.Router();

// Only the team of the ticket's project (and admins) can reach its comments.

// Matches route with "/api/comments/:ticketId"
router
  .route("/:ticketId")
  .post(authorization, projectMember, createComment)
  .get(authorization, projectMember, getTicketComments);

// Matches route with "/api/comments/:ticketId/:commentId"
router
  .route("/:ticketId/:commentId")
  .put(authorization, projectMember, updateComment)
  .delete(authorization, projectMember, deleteComment);

export default router;
