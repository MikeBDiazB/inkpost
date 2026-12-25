/* What a page shows while it loads, when it fails or when there is nothing to list. */
const Status = ({ children, error }) => (
  <section className="container">
    <p className="status" role={error ? "alert" : "status"}>{children}</p>
  </section>
);

export default Status;
