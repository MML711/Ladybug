import {
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from "reactstrap";

// One input with an icon, and its validation message underneath. Used by the
// login and sign-up forms; values, errors and onChange come from useForm.
const AuthField = ({ icon, name, values, errors, onChange, ...inputProps }) => (
  <FormGroup className="mb-3">
    <InputGroup className="input-group-alternative">
      <InputGroupAddon addonType="prepend">
        <InputGroupText>
          <i className={icon} />
        </InputGroupText>
      </InputGroupAddon>
      <Input
        id={name}
        name={name}
        value={values[name]}
        onChange={onChange}
        {...inputProps}
      />
    </InputGroup>
    {errors[name] && (
      <div style={{ fontSize: 12, color: "red" }}>{errors[name]}</div>
    )}
  </FormGroup>
);

export default AuthField;
