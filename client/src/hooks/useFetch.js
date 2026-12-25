import { useEffect, useState } from "react";
import { request } from "../api";

/* Loads an address and ignores the answer if the address changed in the meantime. */
export const useFetch = (path) => {
  const [state, setState] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    let current = true;
    request(path)
      .then((data) => current && setState({ path, data, error: null }))
      .catch((error) => current && setState({ path, data: null, error }));
    return () => {
      current = false;
    };
  }, [path]);

  const loading = state.path !== path;
  return { loading, data: loading ? null : state.data, error: loading ? null : state.error };
};
