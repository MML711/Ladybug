import express from "express";
import { getAvailableUsers } from "../controllers/available-users.js";
import { authorization } from "../middleware/authorization.js";

const router = express.Router();

// Matches route with "/api/availableUsers/:projectId"
router.route("/:projectId").get(authorization, getAvailableUsers);

export default router;
