import { rateLimit, ipKeyGenerator } from "express-rate-limit";

// Limits on guessing passwords. Only failed attempts count
// (skipSuccessfulRequests), so people who type their password right are
// never slowed down. Once a limit is reached, the API answers 429 until the
// window has passed, even to the right password.
//
// The counts are kept in memory: they reset when the API restarts, and each
// API process keeps its own. That's enough for one server; several would
// need a shared store such as Redis.
//
// Behind a hosting provider's proxy, Express must be told to trust it
// (app.set("trust proxy", 1)), or every visitor shares the proxy's address.

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limit = (options, message) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8", // RateLimit and RateLimit-Policy headers
    legacyHeaders: false,
    message: { msg: message },
    ...options,
  });

// The sender's address. IPv6 addresses are grouped by their /56 network, so
// one machine can't dodge the limit by changing the end of its address.
const address = (req) => ipKeyGenerator(req.ip);

const email = (req) =>
  typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";

// Sign-in: 10 failed attempts per account and address in 15 minutes...
const loginPerAccount = limit(
  { limit: 10, keyGenerator: (req) => `${address(req)}|${email(req)}` },
  "Too many failed sign-ins for this account. Please wait 15 minutes and try again."
);

// ...and 50 per address, whichever account, so one address can't try a
// few passwords on each of many accounts.
const loginPerAddress = limit(
  { limit: 50, keyGenerator: address },
  "Too many failed sign-ins. Please wait 15 minutes and try again."
);

export const loginLimits = [loginPerAddress, loginPerAccount];

// Changing your password: 5 wrong current passwords per account in 15
// minutes, so a stolen session can't be used to guess the password. Runs
// after `authorization`, which sets req.user.
export const passwordChangeLimit = limit(
  { limit: 5, keyGenerator: (req) => `user:${req.user}` },
  "Too many attempts to change your password. Please wait 15 minutes and try again."
);
