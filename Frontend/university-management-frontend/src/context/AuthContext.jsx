/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user_data");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    const savedToken = localStorage.getItem("user_token");
    if (savedToken) {
      setToken(savedToken);
    }
    setLoading(false);
  }, []);

  const login = (authData) => {
    const formattedUser = {
      ...authData,
      role: UserRoles[authData.role] || "Guest"
    };

    localStorage.setItem("user_data", JSON.stringify(formattedUser));
    localStorage.setItem("user_token", authData.token);

    setUser(formattedUser);
    setToken(authData.token);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const UserRoles = {
  0: "Admin",
  1: "Teacher",
  2: "Student"
};