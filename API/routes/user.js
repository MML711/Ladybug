import express from "express";
import { passwordChangeLimit } from "../middleware/rateLimits.js";
import {
  changeMyPassword,
  deleteUser,
  getAll,
  getMe,
  updateMe,
  updateMyPhoto,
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

// "/api/users/me": the signed-in user's own account. These come before
// "/:id", so "me" is never read as an id.
router.route("/me").get(authorization, getMe).put(authorization, updateMe);
router.put("/me/photo", authorization, updateMyPhoto);
router.put("/me/password", authorization, passwordChangeLimit, changeMyPassword);

// Matches route with "/api/users/:id": admin only.
router
  .route("/:id")
  .put(authorization, requireRole("admin"), updateUser)
  .delete(authorization, requireRole("admin"), deleteUser);

export default router;
