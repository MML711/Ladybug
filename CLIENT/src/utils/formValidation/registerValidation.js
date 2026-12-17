import { isValidPhone } from "utils/phone";

// Must match MIN_PASSWORD_LENGTH in API/accounts.js. The profile page's
// password form uses it too.
export const MIN_PASSWORD_LENGTH = 8;

export default async function validate(values) {
  let errors = {};

  if (!values.firstName.trim()) {
    errors.firstName = "First name is required";
  }
  if (!values.lastName.trim()) {
    errors.lastName = "Last name is required";
  }

  if (!values.phone) {
    errors.phone = "Phone number is required";
  } else if (!isValidPhone(values.phone, values.phoneCountry)) {
    errors.phone = "Enter a valid phone number for the country you picked";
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
