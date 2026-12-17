import express from "express";
import { login, register } from "../controllers/auth.js";
import { loginLimits } from "../middleware/rateLimits.js";

const router = express.Router();

// The only two routes that work without a login.

// Matches route with "/api/auth/register"
router.route("/register").post(register);

// Matches route with "/api/auth/login"
// Failed attempts are limited (middleware/rateLimits.js).
router.route("/login").post(loginLimits, login);

export default router;
