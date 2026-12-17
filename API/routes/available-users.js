import express from "express";
import { getAvailableUsers } from "../controllers/available-users.js";
import { authorization } from "../middleware/authorization.js";
import { projectManager } from "../middleware/projectAccess.js";

const router = express.Router();

// Matches route with "/api/availableUsers/:projectId": the people who could
// join the project's team, for the managers adding them.
router.route("/:projectId").get(authorization, projectManager, getAvailableUsers);

export default router;
