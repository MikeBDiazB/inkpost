import { Link } from "react-router-dom";

const ErrorPage = () => (
  <section className="error-page">
    <h2>Page Not Found</h2>
    <Link to="/" className="btn primary">Go Back Home</Link>
  </section>
);

export default ErrorPage;
