import { createContext, useContext, useMemo, useState } from "react";
import { loginUser, registerUser } from "../services/api.js";

const AuthContext = createContext(null);

function storedUser() {
  try {
    return JSON.parse(localStorage.getItem("forum_user"));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);

  async function login(credentials) {
    const result = await loginUser(credentials);
    localStorage.setItem("forum_token", result.token);
    localStorage.setItem("forum_user", JSON.stringify(result.user));
    setUser(result.user);
    return result;
  }

  async function register(profile) {
    return registerUser(profile);
  }

  function logout() {
    localStorage.removeItem("forum_token");
    localStorage.removeItem("forum_user");
    setUser(null);
  }

  const value = useMemo(() => ({ user, login, register, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

