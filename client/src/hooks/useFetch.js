import { useEffect, useState } from "react";
import { useUser } from "../context/userContext";

/* Loads an address and ignores the answer if the address or the user changed in the meantime. */
export const useFetch = (path) => {
  const { authRequest } = useUser();
  const [state, setState] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    let current = true;
    authRequest(path)
      .then((data) => current && setState({ path, data, error: null }))
      .catch((error) => current && setState({ path, data: null, error }));
    return () => {
      current = false;
    };
  }, [path, authRequest]);

  const loading = state.path !== path;
  return { loading, data: loading ? null : state.data, error: loading ? null : state.error };
};
