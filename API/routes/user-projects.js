import express from "express";
import {
  assignUser,
  getProjectUsers,
  removeAllUsers,
  removeUser,
} from "../controllers/user-project.js";
import { authorization } from "../middleware/authorization.js";

const router = express.Router();

// Matches route with "/api/userProjects/:projectId"
router
  .route("/:projectId")
  .post(authorization, assignUser)
  .get(authorization, getProjectUsers)
  .delete(authorization, removeAllUsers);

// Matches route with "/api/userProjects/:projectId/:userId"
router.route("/:projectId/:userId").delete(authorization, removeUser);

export default router;
