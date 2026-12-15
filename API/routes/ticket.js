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

const router = express.Router();

// Matches route with "/api/tickets/"
router.route("/").get(authorization, getUserTickets);

// Matches route with "/api/tickets/:projectId"
router
  .route("/:projectId")
  .post(authorization, createTicket)
  .get(authorization, getProjectTickets);

// Matches route with "/api/tickets/:projectId/:ticketId"
router
  .route("/:projectId/:ticketId")
  .get(authorization, getTicket)
  .put(authorization, updateTicket)
  .delete(authorization, deleteTicket);

export default router;
