import express from "express";
import {
  createTicket,
  deleteTicket,
  getProjectTickets,
  getTicket,
  getUserTickets,
  updateTicket,
} from "../controllers/ticket.js";
import { authorization } from "../middleware/authorization.js";
import { projectMember } from "../middleware/projectAccess.js";

const router = express.Router();

// Only the project's team (and admins) can reach its tickets.

// Matches route with "/api/tickets/": your own tickets
router.route("/").get(authorization, getUserTickets);

// Matches route with "/api/tickets/:projectId"
router
  .route("/:projectId")
  .post(authorization, projectMember, createTicket)
  .get(authorization, projectMember, getProjectTickets);

// Matches route with "/api/tickets/:projectId/:ticketId"
router
  .route("/:projectId/:ticketId")
  .get(authorization, projectMember, getTicket)
  .put(authorization, projectMember, updateTicket)
  .delete(authorization, projectMember, deleteTicket);

export default router;
