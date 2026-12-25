const Field = ({ label, as: Tag = "input", children, ...props }) => (
  <label className="form__field">
    <span>{label}</span>
    {children ? <Tag {...props}>{children}</Tag> : <Tag {...props} />}
  </label>
);

export default Field;
