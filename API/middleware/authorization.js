import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import pool from "../connect.js";
import { MANAGER_ROLES } from "../roles.js";

dotenv.config();

// Checks the login token sent in the "token" header, then that its account
// still exists and the token is still current. Stores the user's id on
// req.user and their role on req.role. Both are read from the database on
// every request, so a role change, a deleted account or a password change
// takes effect at once, not when the token expires.
export const authorization = async (req, res, next) => {
  const token = req.header("token");

  if (!token) {
    return res.status(401).json({ msg: "Please sign in" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res
      .status(401)
      .json({ msg: "Your session has expired. Please sign in again." });
  }

  try {
    const { rows } = await pool.query(
      "SELECT user_authority, token_version FROM users WHERE id = $1",
      [payload.user]
    );

    // A genuine token for an account that has since been deleted, or one
    // from before the password was changed (token_version went up). Tokens
    // issued before versions existed count as version 0.
    if (rows.length === 0 || rows[0].token_version !== (payload.ver ?? 0)) {
      return res
        .status(401)
        .json({ msg: "Your session has ended. Please sign in again." });
    }

    req.user = payload.user;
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
