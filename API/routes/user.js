import express from "express";
import {
  deleteUser,
  getAll,
  getUser,
  updatePic,
  updateUser,
} from "../controllers/user.js";
import { authorization, requireRole } from "../middleware/authorization.js";

const router = express.Router();

// Matches route with "/api/users/"
router.route("/").get(authorization, getAll);

// Matches route with "/api/users/:id"
// GET and PATCH act on the signed-in user; PUT and DELETE are admin only.
router
  .route("/:id")
  .get(authorization, getUser)
  .patch(authorization, updatePic)
  .put(authorization, requireRole("admin"), updateUser)
  .delete(authorization, requireRole("admin"), deleteUser);

export default router;
