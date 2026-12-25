import { useCallback, useMemo, useState } from "react";
import { request } from "../api";
import { UserContext } from "./userContext";

const STORAGE_KEY = "blogspot-user";

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

const storeUser = (user) => {
  if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  else localStorage.removeItem(STORAGE_KEY);
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(readUser);

  const saveUser = useCallback((next) => {
    storeUser(next);
    setUser(next);
  }, []);

  // A request made as the logged-in user. An expired session logs the user out.
  const authRequest = useCallback(
    async (path, options) => {
      try {
        return await request(path, { ...options, token: user?.token });
      } catch (error) {
        if (error.status === 401) saveUser(null);
        throw error;
      }
    },
    [user?.token, saveUser]
  );

  const value = useMemo(
    () => ({
      user,
      authRequest,
      login: async (credentials) => saveUser(await request("/users/login", { method: "POST", body: credentials })),
      logout: () => saveUser(null),
      updateUser: (changes) => saveUser({ ...user, ...changes }),
    }),
    [user, authRequest, saveUser]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
