import useForm from "components/Forms/useForm";
import validate from "utils/formValidation/loginValidation";
import API from "utils/API";
import { Link, useSearchParams } from "react-router-dom";

// reactstrap components
import { Alert, Button, Form } from "reactstrap";
import AuthField from "components/Forms/AuthField";
import { rememberRole } from "utils/session";

// Why the last session closed, from ?session= (see utils/session.js).
const SESSION_MESSAGES = {
  expired: "Your session has expired. Please sign in again.",
  ended: "Your session has ended. Please sign in again.",
};

const Login = (props) => {
  const [searchParams] = useSearchParams();
  const sessionMessage = SESSION_MESSAGES[searchParams.get("session")];

  const initialLoginValues = {
    email: "",
    password: "",
  };

  const { handleChange, handleSubmit, values, errors } = useForm(
    submit,
    initialLoginValues,
    validate
  );


  async function submit() {
    const response = await API.login(values);

    if (response.ok) {
      const { token, auth } = await response.json();

      localStorage.setItem("token", token);
      rememberRole(auth);

      props.setAuthLevel(auth);
      props.setAuth(true);

      // Every role starts on the dashboard.
      // The signed-in layout loads your name and photo for the navbar.
      props.navigate("/index");
    } else {
      // The API says why: a wrong email or password, or too many failed
      // attempts (it then waits 15 minutes).
      const { msg } = await response.json().catch(() => ({}));
      alert(msg || "Couldn't sign in. Please try again.");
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
      {sessionMessage && (
        <Alert color="secondary" className="py-2 px-3 text-sm" role="status">
          <i className="ni ni-time-alarm mr-2" aria-hidden="true" />
          {sessionMessage}
        </Alert>
      )}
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
