import express from "express";
import {
  assignUser,
  getProjectUsers,
  removeUser,
} from "../controllers/user-project.js";
import { authorization } from "../middleware/authorization.js";
import { projectManager, projectMember } from "../middleware/projectAccess.js";

const router = express.Router();

// The project's team can see its team; only an admin or a project manager
// on the team can change it. A whole team is set with the project itself (see project.js).

// Matches route with "/api/userProjects/:projectId"
router
  .route("/:projectId")
  .post(authorization, projectManager, assignUser)
  .get(authorization, projectMember, getProjectUsers);

// Matches route with "/api/userProjects/:projectId/:userId"
router
  .route("/:projectId/:userId")
  .delete(authorization, projectManager, removeUser);

export default router;
