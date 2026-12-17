import express from "express";
import {
  createProject,
  deleteProject,
  getAll,
  getProject,
  updateProject,
} from "../controllers/project.js";
import { authorization, managersOnly } from "../middleware/authorization.js";
import { projectMember } from "../middleware/projectAccess.js";

const router = express.Router();

// You see the projects whose team you're on (admins see all); only admins
// and project managers can change them.

// Matches route with "/api/projects/"
router
  .route("/")
  .get(authorization, getAll)
  .post(authorization, managersOnly, createProject);

// Matches route with "/api/projects/:id"
router
  .route("/:id")
  .get(authorization, projectMember, getProject)
  .put(authorization, managersOnly, updateProject)
  .delete(authorization, managersOnly, deleteProject);

export default router;
