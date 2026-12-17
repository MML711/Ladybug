import bcrypt from "bcryptjs";
import pool from "../connect.js";

import { ROLES } from "../roles.js";
import { isId } from "../http.js";
import {
  detailsProblem,
  isEmail,
  passwordProblem,
  signToken,
} from "../accounts.js";

// What the profile page shows. Never the password hash.
const PROFILE_COLUMNS =
  "first_name, last_name, phone, email, user_authority, profile_picture";

// Everyone in the organization. Admins get each person's full details, for
// Administration. Project managers get only what the team picker shows: the
// name and email, but not phone numbers or roles.
export const getAll = async (req, res) => {
  const columns =
    req.role === "admin"
      ? "id, first_name, last_name, phone, email, user_authority"
      : "id, first_name, last_name, email";
  try {
    const { rows } = await pool.query(
      `SELECT ${columns} FROM users ORDER BY id`
    );

    res.json(rows);
  } catch (err) {
    console.error("Failed to get users:", err);
    res.status(500).json({ msg: "Unable to get users" });
  }
};

// The handlers named ...Me and ...My act on the signed-in user, whoever the
// login token says that is (/api/users/me).

export const getMe = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = $1`,
      [req.user]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(`Failed to get user ${req.user}:`, err);
    res.status(500).json({ msg: "Unable to get your profile" });
  }
};

// Your name and phone number. Only an admin can change your email or role.
// Answers with the saved profile.
export const updateMe = async (req, res) => {
  const { first_name, last_name, phone } = req.body;

  const problem = detailsProblem(first_name, last_name, phone);
  if (problem) {
    return res.status(400).json({ msg: problem });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users SET (first_name, last_name, phone) = ($1, $2, $3) WHERE id = $4 RETURNING ${PROFILE_COLUMNS}`,
      [first_name.trim(), last_name.trim(), phone || null, req.user]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error(`Failed to update the details of user ${req.user}:`, err);
    res.status(500).json({ msg: "Unable to save your details" });
  }
};

// Changes your password, given the current one. Every other session ends:
// token_version goes up, so the API stops accepting your older tokens. This
// session carries on with the new token in the answer.
export const changeMyPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (typeof currentPassword !== "string" || !currentPassword) {
    return res.status(400).json({ msg: "Enter your current password" });
  }
  const problem = passwordProblem(newPassword);
  if (problem) {
    return res.status(400).json({ msg: problem });
  }

  try {
    const { rows } = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1",
      [req.user]
    );
    const hash = rows[0]?.password_hash;

    // 400, not 401: the app treats a 401 as "your session has ended" and
    // signs you out.
    if (!hash || !(await bcrypt.compare(currentPassword, hash))) {
      return res.status(400).json({ msg: "Your current password is incorrect" });
    }
    if (await bcrypt.compare(newPassword, hash)) {
      return res
        .status(400)
        .json({ msg: "Choose a new password, not your current one" });
    }

    const { rows: updated } = await pool.query(
      "UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2 RETURNING token_version",
      [await bcrypt.hash(newPassword, 10), req.user]
    );

    res.json({
      msg: "Password changed",
      token: signToken(req.user, updated[0].token_version),
    });
  } catch (err) {
    console.error(`Failed to change the password of user ${req.user}:`, err);
    res.status(500).json({ msg: "Unable to change your password" });
  }
};

// Your profile picture. Only pictures uploaded to Firebase Storage are
// accepted, so a profile can't point at any other site.
export const updateMyPhoto = async (req, res) => {
  const { pic } = req.body;

  if (
    typeof pic !== "string" ||
    !pic.startsWith("https://firebasestorage.googleapis.com/")
  ) {
    return res
      .status(400)
      .json({ msg: "The picture must be uploaded through the app" });
  }

  try {
    await pool.query("UPDATE users SET profile_picture = $1 WHERE id = $2", [
      pic,
      req.user,
    ]);

    res.json({ msg: "Profile picture updated" });
  } catch (err) {
    console.error(`Failed to update the picture of user ${req.user}:`, err);
    res.status(500).json({ msg: "Unable to update your profile picture" });
  }
};

// Admin only (see routes/user.js).
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, phone, email, user_authority } = req.body;

  if (!isId(id)) {
    return res.status(404).json({ msg: "User not found" });
  }
  const problem = detailsProblem(first_name, last_name, phone);
  if (problem) {
    return res.status(400).json({ msg: problem });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ msg: "A valid email address is required" });
  }
  if (!ROLES.includes(user_authority)) {
    return res
      .status(400)
      .json({ msg: `Role must be one of: ${ROLES.join(", ")}` });
  }

  try {
    const { rowCount } = await pool.query(
      "UPDATE users SET (first_name, last_name, phone, email, user_authority) = ($1, $2, $3, $4, $5) WHERE id = $6",
      [first_name.trim(), last_name.trim(), phone || null, email.trim(), user_authority, id]
    );

    if (rowCount === 0) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(`${first_name.trim()} ${last_name.trim()} profile: updated successfully`);
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ msg: "Another account already uses that email" });
    }
    console.error(`Failed to update user ${id}:`, err);
    res.status(500).json({ msg: "Unable to update the user" });
  }
};

// Admin only (see routes/user.js).
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (!isId(id)) {
    return res.status(404).json({ msg: "User not found" });
  }

  try {
    const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1", [
      id,
    ]);

    if (rowCount === 0) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json({ msg: `User ${id} deleted` });
  } catch (err) {
    // Tickets and comments keep their author, so the database refuses.
    if (err.code === "23503") {
      return res.status(409).json({
        msg: "This user has opened tickets or written comments, so they can't be deleted.",
      });
    }
    console.error(`Failed to delete user ${id}:`, err);
    res.status(500).json({ msg: "Unable to delete the user" });
  }
};
