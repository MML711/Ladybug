import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from "reactstrap";
import { COUNTRIES, tidyPhone } from "utils/phone";
import "./Forms.css";

// A phone number and its country. The list of countries shows their full
// names, but the closed picker only shows "US +1", so it stays narrow: the
// real <select> lies invisibly over that label, so a click, the keyboard and
// screen readers all reach it as usual.
//
// onChange receives { country, number } whenever either changes, and once
// more when the field is left, with the number tidied ("(415) 555-0101").
const PhoneField = ({
  id,
  country,
  number,
  onChange,
  alternative = false,
  ...inputProps
}) => {
  const callingCode = COUNTRIES.find((c) => c.code === country)?.callingCode;

  return (
    <InputGroup className={alternative ? "input-group-alternative" : ""}>
      <InputGroupAddon addonType="prepend">
        <InputGroupText className="phone-country">
          <span aria-hidden="true">
            {country} +{callingCode}
          </span>
          <i className="fas fa-caret-down ml-2" aria-hidden="true" />
          <select
            aria-label="Country"
            value={country}
            onChange={(e) => onChange({ country: e.target.value, number })}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} (+{c.callingCode})
              </option>
            ))}
          </select>
        </InputGroupText>
      </InputGroupAddon>
      <Input
        id={id}
        type="tel"
        autoComplete="tel-national"
        value={number}
        onChange={(e) => onChange({ country, number: e.target.value })}
        onBlur={() => onChange(tidyPhone(number, country))}
        {...inputProps}
      />
    </InputGroup>
  );
};

export default PhoneField;
