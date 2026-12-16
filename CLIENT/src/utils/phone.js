import parsePhoneNumber, {
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  isValidPhoneNumber,
} from "libphonenumber-js";

// Phone numbers are typed as a country plus the number ("US" and
// "(415) 555-0101") and stored in international format ("+14155550101").
// A number typed with its own "+" code doesn't need the country.

// The country picked to start with: the browser's region ("en-US" -> US,
// "fr-CA" -> CA), or the US if the browser doesn't say.
export const DEFAULT_COUNTRY = (() => {
  const tags = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const tag of tags) {
    const region = (tag || "").split("-")[1]?.toUpperCase();
    if (region && isSupportedCountry(region)) return region;
  }
  return "US";
})();

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return null; // Older browsers: show the country code instead.
  }
})();

// Every country, by name: [{ code: "CA", name: "Canada", callingCode: "1" }, ...]
export const COUNTRIES = getCountries()
  .map((code) => ({
    code,
    name: regionNames?.of(code) || code,
    callingCode: getCountryCallingCode(code),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const isValidPhone = (number, country = DEFAULT_COUNTRY) =>
  isValidPhoneNumber(number || "", country);

// "(415) 555-0101" in the US -> "+14155550101", for saving. Null if it isn't a
// phone number.
export const toStoredPhone = (number, country = DEFAULT_COUNTRY) =>
  parsePhoneNumber(number || "", country)?.number ?? null;

// "+14155550101" -> { country: "US", number: "(415) 555-0101" }, to edit it.
export const splitPhone = (stored) => {
  const parsed = parsePhoneNumber(stored || "");
  return parsed?.country
    ? { country: parsed.country, number: parsed.formatNational() }
    : { country: DEFAULT_COUNTRY, number: stored || "" };
};

// Tidies a typed number once the field is left: "4155550101" in the US ->
// "(415) 555-0101", and "+48 512345678" -> Poland, "512 345 678". Anything
// that isn't a valid number is left as typed, for the form to point out.
export const tidyPhone = (number, country) => {
  const parsed = parsePhoneNumber(number || "", country);
  if (!parsed?.isValid()) return { country, number };
  return { country: parsed.country || country, number: parsed.formatNational() };
};

// "+14155550101" -> "+1 415 555 0101", for showing. Anything else is shown as
// it is.
export const formatPhone = (phone) =>
  parsePhoneNumber(phone || "")?.formatInternational() ?? (phone || "");
