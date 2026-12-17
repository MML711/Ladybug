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

import useForm from "components/Forms/useForm";
import validate from "utils/formValidation/loginValidation";
import API from "utils/API";
import { Link } from "react-router-dom";

// reactstrap components
import { Button, Form } from "reactstrap";
import AuthField from "components/Forms/AuthField";
import { useContext } from "react";
import { AuthContext } from "context/AuthContext";

const Login = (props) => {
  const initialLoginValues = {
    email: "",
    password: "",
  };

  const { handleChange, handleSubmit, values, errors } = useForm(
    submit,
    initialLoginValues,
    validate
  );

  const { setValues } = useContext(AuthContext);

  async function submit() {
    const response = await API.login(values);

    if (response.ok) {
      // const { token, auth } = await response.json();
      const { token, auth } = await response.json();

      localStorage.setItem("token", token);
      localStorage.setItem("auth", auth);

      props.setAuthLevel(auth);
      props.setAuth(true);

      // set expiration timer
      const expiration = new Date();
      expiration.setHours(expiration.getHours() + 15);
      localStorage.setItem("expiration", expiration.toISOString());

      // Every role starts on the dashboard.
      props.navigate("/index");

      values.email = "";
      values.password = "";

      const { first_name, last_name, profile_picture } = await API.getUser();
      setValues(first_name, last_name, profile_picture);
    } else {
      alert("Invalid login");
    }
  }

  const fieldProps = { values, errors, onChange: handleChange };

  // The layout (layouts/Auth.js) provides the card around this.
  return (
    <>
      <h2 className="mb-1">Sign in</h2>
      <p className="text-muted mb-4">
        Welcome back. Sign in to see your projects and tickets.
      </p>
      <Form role="form" onSubmit={handleSubmit}>
        <AuthField
          icon="ni ni-email-83"
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="email"
          {...fieldProps}
        />
        <AuthField
          icon="ni ni-lock-circle-open"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          {...fieldProps}
        />
        <Button className="mt-2" color="primary" type="submit" block>
          Sign in
        </Button>
      </Form>
      <p className="text-center text-muted mt-4 mb-0">
        <small>
          New here? <Link to="/auth/register">Create an account</Link>
        </small>
      </p>
    </>
  );
};

export default Login;
