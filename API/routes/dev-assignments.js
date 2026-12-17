import express from "express";
import { getAssignedDevs } from "../controllers/dev-assignments.js";
import { authorization } from "../middleware/authorization.js";
import { projectMember } from "../middleware/projectAccess.js";

const router = express.Router();

// Matches route with "/api/devAssignments/:ticketId". Assignees are set with
// the ticket itself (PUT and POST /api/tickets).
router.route("/:ticketId").get(authorization, projectMember, getAssignedDevs);

export default router;
