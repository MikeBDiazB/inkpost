import { useSubmit } from "../hooks/useSubmit";

const Form = ({ title, submitLabel, action, children, footer }) => {
  const { error, sending, onSubmit } = useSubmit(action);

  return (
    <section className="form-page">
      <div className="container form__container">
        <h2>{title}</h2>
        <form className="form" onSubmit={onSubmit}>
          {error && <p className="form__error" role="alert">{error}</p>}
          {children}
          <button type="submit" className="btn primary" disabled={sending}>{submitLabel}</button>
        </form>
        {footer && <small>{footer}</small>}
      </div>
    </section>
  );
};

export default Form;
