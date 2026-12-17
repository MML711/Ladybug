import express from "express";
import {
  deleteUser,
  getAll,
  getUser,
  updatePic,
  updateUser,
} from "../controllers/user.js";
import {
  authorization,
  managersOnly,
  requireRole,
} from "../middleware/authorization.js";

const router = express.Router();

// Matches route with "/api/users/"
// Admins and project managers, who pick people for a project's team.
router.route("/").get(authorization, managersOnly, getAll);

// Matches route with "/api/users/:id"
// GET and PATCH act on the signed-in user; PUT and DELETE are admin only.
router
  .route("/:id")
  .get(authorization, getUser)
  .patch(authorization, updatePic)
  .put(authorization, requireRole("admin"), updateUser)
  .delete(authorization, requireRole("admin"), deleteUser);

export default router;
