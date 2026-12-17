import pool from "../connect.js";

import { ROLES } from "../roles.js";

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

// The signed-in user's own profile. The :id in the URL is ignored: the login
// token decides whose profile this is.
export const getUser = async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT first_name, last_name, phone, email, user_authority, profile_picture FROM users WHERE id = $1",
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

// Updates the signed-in user's own profile picture. Only pictures uploaded to
// Firebase Storage are accepted, so a profile can't point at any other site.
export const updatePic = async (req, res) => {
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

    res.json("Profile picture updated");
  } catch (err) {
    console.error(`Failed to update the picture of user ${req.user}:`, err);
    res.status(500).json({ msg: "Unable to update your profile picture" });
  }
};

// Admin only (see routes/user.js).
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, phone, email, user_authority } = req.body;
  const isText = (value) => typeof value === "string" && value.trim() !== "";

  if (!isText(first_name) || !isText(last_name)) {
    return res.status(400).json({ msg: "First and last name are required" });
  }
  if (!isText(email) || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ msg: "A valid email address is required" });
  }
  if (phone != null && typeof phone !== "string") {
    return res.status(400).json({ msg: "The phone number must be text" });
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
