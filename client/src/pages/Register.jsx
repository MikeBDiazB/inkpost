import { Link, Navigate } from "react-router-dom";
import { request } from "../api";
import Field from "../components/Field";
import Form from "../components/Form";
import { useUser } from "../context/userContext";

const Register = () => {
  const { user, login } = useUser();

  const register = async (form) => {
    const body = Object.fromEntries(form);
    await request("/users/register", { method: "POST", body });
    await login({ email: body.email, password: body.password });
  };

  if (user) return <Navigate to="/" replace />;
  return (
    <Form
      title="Register"
      note={__DEMO__ && "This is a demo. Only you will see your account and your posts, and they are deleted after 24 hours. You can use a made-up email."}
      submitLabel="Create account"
      action={register}
      footer={<>Already have an account? <Link to="/login" className="link">Login</Link></>}
    >
      <Field label="Full name" name="name" autoComplete="name" maxLength={60} required autoFocus />
      <Field label="Email" type="email" name="email" autoComplete="email" required />
      <Field label="Password (at least 6 characters)" type="password" name="password" autoComplete="new-password" minLength={6} required />
      <Field label="Repeat the password" type="password" name="password2" autoComplete="new-password" minLength={6} required />
    </Form>
  );
};

export default Register;
