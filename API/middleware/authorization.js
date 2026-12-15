import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import pool from "../connect.js";
import { MANAGER_ROLES } from "../roles.js";

dotenv.config();

// Checks the login token sent in the "token" header and stores the
// signed-in user's id on req.user.
export const authorization = (req, res, next) => {
  const token = req.header("token");

  if (!token) {
    return res.status(401).json({ msg: "Please log in" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET).user;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ msg: "Your session has expired. Please log in again." });
  }
};

// Lets the request through only if the signed-in user has one of the given
// roles. Use it after `authorization`. The role is read from the database on
// every request, so a role change takes effect immediately.
export const requireRole =
  (...roles) =>
  async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        "SELECT user_authority FROM users WHERE id = $1",
        [req.user]
      );

      if (rows.length === 0 || !roles.includes(rows[0].user_authority)) {
        return res
          .status(403)
          .json({ msg: "You don't have permission to do that" });
      }

      next();
    } catch (err) {
      console.error("Role check failed:", err);
      res.status(500).json({ msg: "Could not check your permissions" });
    }
  };

// For routes that only admins and project managers may use.
export const managersOnly = requireRole(...MANAGER_ROLES);
