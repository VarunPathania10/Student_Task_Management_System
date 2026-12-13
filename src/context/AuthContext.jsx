// =====================================================
// AuthContext  -  who is logged in, shared with every page
// =====================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // the logged-in user (null = nobody). Read once when the app starts.
  const [user, setUser] = useState(authService.getCurrentUser);

  // if the user logs in or out in ANOTHER tab, follow along in this tab
  useEffect(function () {
    function handleStorage(event) {
      if (event.key === authService.AUTH_USER_KEY || event.key === null) {
        setUser(authService.getCurrentUser());
      }
    }
    window.addEventListener("storage", handleStorage);
    return function () {
      window.removeEventListener("storage", handleStorage);   // clean up
    };
  }, []);

  const login = useCallback(async function (details) {
    const loggedIn = await authService.signIn(details);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const register = useCallback(async function (details) {
    const created = await authService.signUp(details);
    setUser(created);
    return created;
  }, []);

  const loginAsGuest = useCallback(async function () {
    const guest = await authService.continueAsGuest();
    setUser(guest);
    return guest;
  }, []);

  const logout = useCallback(function () {
    return authService.signOut().then(function () {
      setUser(null);
    });
  }, []);

  const value = useMemo(function () {
    return { user, login, register, loginAsGuest, logout };
  }, [user, login, register, loginAsGuest, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
