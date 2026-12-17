import jwt from "jsonwebtoken";

// Rules for accounts, shared by sign-up, the profile page and Administration
// so that each one checks the same things. The app's forms check them too;
// these are the ones that count.

export const MIN_PASSWORD_LENGTH = 8;
const TOKEN_LIFETIME = "15h";

// users.first_name and users.last_name are VARCHAR(100).
const MAX_NAME_LENGTH = 100;

// Phone numbers are stored in E.164 form: "+", the country code and the
// number, at most 15 digits ("+14155550101"). The app's phone field writes
// them like that; the API only checks the shape.
const E164 = /^\+[1-9]\d{6,14}$/;

// A login token for the user. `version` is their token_version: the API only
// accepts tokens whose version matches (see middleware/authorization.js).
export const signToken = (userId, version) =>
  jwt.sign({ user: userId, ver: version }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_LIFETIME,
  });

export const isEmail = (email) =>
  typeof email === "string" && /^\S+@\S+\.\S+$/.test(email.trim());

// What's wrong with a name and phone number, if anything. The phone number may
// be left out.
export function detailsProblem(firstName, lastName, phone) {
  const names = [
    ["First name", firstName],
    ["Last name", lastName],
  ];
  for (const [label, name] of names) {
    if (typeof name !== "string" || !name.trim()) {
      return "First and last name are required";
    }
    if (name.trim().length > MAX_NAME_LENGTH) {
      return `${label} can be at most ${MAX_NAME_LENGTH} characters`;
    }
  }
  if (phone != null && phone !== "" && !(typeof phone === "string" && E164.test(phone))) {
    return "The phone number must include its country code, like +14155550101";
  }
  return null;
}

export const passwordProblem = (password) =>
  typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH
    ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    : null;
