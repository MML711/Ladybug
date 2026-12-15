import { isValidPhoneNumber } from "libphonenumber-js";

// Must match MIN_PASSWORD_LENGTH in API/controllers/auth.js
const MIN_PASSWORD_LENGTH = 8;

export default async function validate(values) {
  let errors = {};

  if (!values.firstName.trim()) {
    errors.firstName = "First name is required";
  }
  if (!values.lastName.trim()) {
    errors.lastName = "Last name is required";
  }

  // Numbers without a country code are read as Polish ("PL"), matching Register.js
  if (!values.phone) {
    errors.phone = "Phone number is required";
  } else if (!isValidPhoneNumber(values.phone, "PL")) {
    errors.phone = "Enter a valid phone number";
  }

  if (!values.email) {
    errors.email = "Email is required";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email)) {
    errors.email = "Enter a valid email address";
  }

  if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords don't match";
  }

  return errors;
}
