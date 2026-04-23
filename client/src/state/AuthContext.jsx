import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../utils/api.js";

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("meditrack_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [token]);

  const login = async (payload) => {
    const response = await api.post("/auth/login", payload);
    const nextToken = response.data.token;
    localStorage.setItem("meditrack_token", nextToken);
    setToken(nextToken);
    setUser(response.data.user);
  };

  const register = async (payload) => {
    const response = await api.post("/auth/register", payload);
    const nextToken = response.data.token;
    localStorage.setItem("meditrack_token", nextToken);
    setToken(nextToken);
    setUser(response.data.user);
  };

  const logout = async () => {
    await api.post("/auth/logout");
    localStorage.removeItem("meditrack_token");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => useContext(AuthContext);

export { AuthProvider, useAuth };
