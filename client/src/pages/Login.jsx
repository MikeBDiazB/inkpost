import { Link, Navigate, useLocation } from "react-router-dom";
import Field from "../components/Field";
import Form from "../components/Form";
import { useUser } from "../context/userContext";

const Login = () => {
  const { user, login } = useUser();
  const { state } = useLocation();

  if (user) return <Navigate to={state?.from ?? "/"} replace />;
  return (
    <Form
      title="Login"
      submitLabel="Login"
      action={(form) => login(Object.fromEntries(form))}
      footer={<>No account yet? <Link to="/register" className="link">Register</Link></>}
    >
      <Field label="Email" type="email" name="email" autoComplete="email" required autoFocus />
      <Field label="Password" type="password" name="password" autoComplete="current-password" required />
    </Form>
  );
};

export default Login;
