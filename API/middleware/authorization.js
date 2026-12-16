import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import pool from "../connect.js";
import { MANAGER_ROLES } from "../roles.js";

dotenv.config();

// Checks the login token sent in the "token" header, then that its account
// still exists. Stores the user's id on req.user and their role on req.role.
// The role is read from the database on every request, so a role change or
// a deleted account takes effect at once, not when the token expires.
export const authorization = async (req, res, next) => {
  const token = req.header("token");

  if (!token) {
    return res.status(401).json({ msg: "Please sign in" });
  }

  let userId;
  try {
    userId = jwt.verify(token, process.env.JWT_SECRET).user;
  } catch (err) {
    return res
      .status(401)
      .json({ msg: "Your session has expired. Please sign in again." });
  }

  try {
    const { rows } = await pool.query(
      "SELECT user_authority FROM users WHERE id = $1",
      [userId]
    );

    // A valid token for an account that has since been deleted.
    if (rows.length === 0) {
      return res
        .status(401)
        .json({ msg: "Your session has ended. Please sign in again." });
    }

    req.user = userId;
    req.role = rows[0].user_authority;
    next();
  } catch (err) {
    console.error("Session check failed:", err);
    res.status(500).json({ msg: "Could not check your session" });
  }
};

// Lets the request through only if the signed-in user has one of the given
// roles. Use it after `authorization`, which reads the role.
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res
        .status(403)
        .json({ msg: "You don't have permission to do that" });
    }
    next();
  };

// For routes that only admins and project managers may use.
export const managersOnly = requireRole(...MANAGER_ROLES);
