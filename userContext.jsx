import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const UserContext = createContext();
export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch user data from backend if token exists
useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) {
    setLoading(false);
    return;
  }

  const fetchUser = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/get-user-data",
        null,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data.success) {
        setUser(res.data.user);
        setIsLogin(true);
      } else {
        setIsLogin(false);
      }
    } catch (err) {
      console.error("Error fetching user:", err.response?.data || err.message);
      setIsLogin(false);
    } finally {
      setLoading(false);
    }
  };

  fetchUser();
}, [localStorage.getItem("token")]); // ✅ refetch if token changes



  // Optional: helper function to logout user
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setIsLogin(false);
  };

  return (
    <UserContext.Provider
      value={{ user, setUser, isLogin, setIsLogin, loading, logout }}
    >
      {children}
    </UserContext.Provider>
  );
};
