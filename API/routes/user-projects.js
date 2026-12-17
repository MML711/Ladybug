import express from "express";
import {
  assignUser,
  getProjectUsers,
  removeUser,
} from "../controllers/user-project.js";
import { authorization, managersOnly } from "../middleware/authorization.js";

const router = express.Router();

// Everyone can see a project's team; only admins and project managers can
// change it. A whole team is set with the project itself (see project.js).

// Matches route with "/api/userProjects/:projectId"
router
  .route("/:projectId")
  .post(authorization, managersOnly, assignUser)
  .get(authorization, getProjectUsers);

// Matches route with "/api/userProjects/:projectId/:userId"
router
  .route("/:projectId/:userId")
  .delete(authorization, managersOnly, removeUser);

export default router;
