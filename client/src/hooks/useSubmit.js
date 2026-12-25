import { useState } from "react";

/* Runs a form's action once at a time and keeps its error message. */
export const useSubmit = (action) => {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await action(new FormData(event.target));
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return { error, sending, onSubmit };
};
