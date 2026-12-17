import pool from "../connect.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const TOKEN_LIFETIME = "15h";
const MIN_PASSWORD_LENGTH = 8;

const signToken = (userId) =>
  jwt.sign({ user: userId }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_LIFETIME,
  });

export const register = async (req, res) => {
  const { firstName, lastName, phone, email, password } = req.body;

  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ msg: "A valid email address is required" });
  }
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      msg: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    // The role never comes from the request: every new account starts as a
    // developer, and only an admin can change it. New accounts have no photo
    // until they upload one from their profile.
    const { rows } = await pool.query(
      "INSERT INTO users (first_name, last_name, phone, email, password_hash, user_authority) VALUES ($1, $2, $3, $4, $5, 'developer') RETURNING id",
      [firstName, lastName, phone, email, hash]
    );

    res.status(201).json({ token: signToken(rows[0].id) });
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ msg: "An account with that email already exists" });
    }
    console.error("Sign-up failed:", err);
    res.status(500).json({ msg: "Sign-up failed. Please try again." });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { rows } = await pool.query(
      "SELECT id, password_hash, user_authority FROM users WHERE email = $1",
      [email]
    );
    const user = rows[0];

    // Same answer for an unknown email and a wrong password, so the response
    // doesn't reveal which emails have accounts.
    const passwordMatches =
      user && (await bcrypt.compare(String(password ?? ""), user.password_hash));

    if (!passwordMatches) {
      return res.status(401).json({ msg: "Email or password is incorrect" });
    }

    res.json({ token: signToken(user.id), auth: user.user_authority });
  } catch (err) {
    console.error("Login failed:", err);
    res.status(500).json({ msg: "Login failed. Please try again." });
  }
};
