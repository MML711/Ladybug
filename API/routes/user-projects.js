import express from "express";
import {
  assignUser,
  getProjectUsers,
  removeAllUsers,
  removeUser,
} from "../controllers/user-project.js";
import { authorization, managersOnly } from "../middleware/authorization.js";

const router = express.Router();

// Everyone can see a project's team; only admins and project managers can
// change it.

// Matches route with "/api/userProjects/:projectId"
router
  .route("/:projectId")
  .post(authorization, managersOnly, assignUser)
  .get(authorization, getProjectUsers)
  .delete(authorization, managersOnly, removeAllUsers);

// Matches route with "/api/userProjects/:projectId/:userId"
router
  .route("/:projectId/:userId")
  .delete(authorization, managersOnly, removeUser);

export default router;
