import express from "express";
import {
  assignDev,
  getAssignedDevs,
  removeAllDevs,
  removeDev,
} from "../controllers/dev-assignments.js";
import { authorization } from "../middleware/authorization.js";

const router = express.Router();

// Matches route with "/api/devAssignments/"
router.route("/").delete(authorization, removeDev);

// Matches route with "/api/devAssignments/:ticketId"
router
  .route("/:ticketId")
  .post(authorization, assignDev)
  .get(authorization, getAssignedDevs)
  .delete(authorization, removeAllDevs);

export default router;
