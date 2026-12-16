/*!

=========================================================
* Argon Dashboard React - v1.2.3
=========================================================

* Product Page: https://www.creative-tim.com/product/argon-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/argon-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/

// reactstrap components
import useForm from "../components/Forms/useForm";
import registerValidation from "../utils/formValidation/registerValidation";
import parsePhoneNumber from "libphonenumber-js";
import API from "utils/API";
import { Link } from "react-router-dom";

import { Button, Form, Row, Col } from "reactstrap";
import AuthField from "components/Forms/AuthField";

const Register = (props) => {
  const initialValues = {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  };

  const { handleChange, handleSubmit, values, errors } = useForm(
    submit,
    initialValues,
    registerValidation
  );

  async function submit() {
    // New accounts are always developers: the API sets the role itself.
    const response = await API.register({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
      // Stored in international format, e.g. +48512345678
      phone: parsePhoneNumber(values.phone, "PL").number,
    });

    if (response.ok) {
      props.navigate("/auth/login");
    } else {
      const { msg } = await response.json().catch(() => ({}));
      alert(msg || "Sign-up failed. Please try again.");
    }
  }

  const fieldProps = { values, errors, onChange: handleChange };

  // The layout (layouts/Auth.js) provides the card around this.
  return (
    <>
      <h2 className="mb-1">Create your account</h2>
      <p className="text-muted mb-4">
        New accounts start as developers. An admin can change your role.
      </p>
      <Form role="form" onSubmit={handleSubmit}>
        <Row form>
          <Col md={6}>
            <AuthField
              icon="ni ni-single-02"
              name="firstName"
              type="text"
              placeholder="First name"
              autoComplete="given-name"
              {...fieldProps}
            />
          </Col>
          <Col md={6}>
            <AuthField
              icon="ni ni-single-02"
              name="lastName"
              type="text"
              placeholder="Last name"
              autoComplete="family-name"
              {...fieldProps}
            />
          </Col>
        </Row>
        <Row form>
          <Col md={6}>
            <AuthField
              icon="ni ni-email-83"
              name="email"
              type="email"
              placeholder="Email"
              autoComplete="email"
              {...fieldProps}
            />
          </Col>
          <Col md={6}>
            <AuthField
              icon="ni ni-mobile-button"
              name="phone"
              type="tel"
              placeholder="Phone number"
              autoComplete="tel"
              {...fieldProps}
            />
          </Col>
        </Row>
        <Row form>
          <Col md={6}>
            <AuthField
              icon="ni ni-lock-circle-open"
              name="password"
              type="password"
              placeholder="Password"
              autoComplete="new-password"
              {...fieldProps}
            />
          </Col>
          <Col md={6}>
            <AuthField
              icon="ni ni-lock-circle-open"
              name="confirmPassword"
              type="password"
              placeholder="Confirm password"
              autoComplete="new-password"
              {...fieldProps}
            />
          </Col>
        </Row>
        <Button className="mt-2" color="primary" type="submit" block>
          Create account
        </Button>
      </Form>
      <p className="text-center text-muted mt-4 mb-0">
        <small>
          Already have an account? <Link to="/auth/login">Sign in</Link>
        </small>
      </p>
    </>
  );
};

export default Register;
