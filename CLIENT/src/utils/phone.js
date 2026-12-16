import parsePhoneNumber, { isValidPhoneNumber } from "libphonenumber-js";

// Phone numbers are stored in international format ("+48512345678").
// Numbers typed without a country code are read as Polish numbers.
export const DEFAULT_COUNTRY = "PL";

export const isValidPhone = (phone) =>
  isValidPhoneNumber(phone || "", DEFAULT_COUNTRY);

// "512 345 678" -> "+48512345678", for saving. Null if it isn't a phone number.
export const toStoredPhone = (phone) =>
  parsePhoneNumber(phone || "", DEFAULT_COUNTRY)?.number ?? null;

// "+48512345678" -> "+48 512 345 678", for showing. Anything else is shown as it is.
export const formatPhone = (phone) =>
  parsePhoneNumber(phone || "", DEFAULT_COUNTRY)?.formatInternational() ??
  (phone || "");
