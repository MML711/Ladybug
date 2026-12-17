import express from "express";
import {
  createProject,
  deleteProject,
  getAll,
  getProject,
  updateProject,
} from "../controllers/project.js";
import { authorization, managersOnly } from "../middleware/authorization.js";
import { projectManager, projectMember } from "../middleware/projectAccess.js";

const router = express.Router();

// You see the projects whose team you're on (admins see all). Admins and
// project managers can create projects; a project can only be edited or
// deleted by an admin or a project manager on its team.

// Matches route with "/api/projects/"
router
  .route("/")
  .get(authorization, getAll)
  .post(authorization, managersOnly, createProject);

// Matches route with "/api/projects/:id"
router
  .route("/:id")
  .get(authorization, projectMember, getProject)
  .put(authorization, projectManager, updateProject)
  .delete(authorization, projectManager, deleteProject);

export default router;
