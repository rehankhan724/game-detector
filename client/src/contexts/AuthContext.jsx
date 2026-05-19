import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isImpersonating, setIsImpersonating] = useState(!!sessionStorage.getItem('impersonationToken'));

  useEffect(() => {
    // Check for existing session on app startup
    validateAuth();

    // Add auto-logout on browser tab close
    const handleBeforeUnload = () => {
      // Attempt to logout when tab closes
      navigator.sendBeacon("/api/auth/logout");
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const clearExistingTokens = () => {
    // Clear any existing tokens to prevent auto-login
    sessionStorage.removeItem("accessToken");
    // Note: We can't directly clear HTTP-only cookies from frontend
    // The backend will handle invalidating them on the next request
  };

  const validateAuth = async () => {
    try {
      // Check if user has a valid session by calling /auth/me
      const res = await api.get("/auth/me");

      // Only set user if validation succeeds and user data is valid
      if (
        res.data &&
        res.data.user &&
        res.data.user.id &&
        res.data.user.email
      ) {
        setUser(res.data.user);

        // Store token in sessionStorage for socket authentication
        const cookies = document.cookie.split(";");
        for (let cookie of cookies) {
          const [name, value] = cookie.trim().split("=");
          if (name === "accessToken") {
            sessionStorage.setItem("accessToken", value);
            break;
          }
        }
      } else {
        setUser(null);
        sessionStorage.removeItem("accessToken");
      }
    } catch (error) {
      // Any error means user is not authenticated - handle 401 vs other errors
      console.log(
        "🚨 Auth validation failed:",
        error.response?.status || error.message,
      );
      setUser(null);
      sessionStorage.removeItem("accessToken");
      // CRITICAL: Always set isLoading to false, even on authentication failure
      // This prevents infinite loading state and allows proper redirect to login
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });

      if (res.data.user) {
        setUser(res.data.user);

        // Store token in sessionStorage for socket authentication
        const cookies = document.cookie.split(";");
        for (let cookie of cookies) {
          const [name, value] = cookie.trim().split("=");
          if (name === "accessToken") {
            sessionStorage.setItem("accessToken", value);
            break;
          }
        }

        return { success: true, user: res.data.user };
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      setUser(null);
      sessionStorage.removeItem("accessToken");
      throw error;
    }
  };

  const signup = async (name, email, password) => {
    const res = await api.post("/auth/signup", { name, email, password });
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Continue with logout even if API call fails
      console.error("Logout API call failed:", error);
    } finally {
      setUser(null);
      sessionStorage.removeItem("accessToken");
    }
  };

  const checkAuth = async () => {
    try {
      const res = await api.get("/auth/me");
      if (res.data && res.data.user && res.data.user.id) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.log("Auth check failed:", error.message);
      setUser(null);
    }
  };

  const impersonate = (token, userData) => {
    sessionStorage.setItem('impersonationToken', token);
    setIsImpersonating(true);
    setUser(userData);
  };

  const exitImpersonation = () => {
    sessionStorage.removeItem('impersonationToken');
    setIsImpersonating(false);
    // Hard navigate to superadmin dashboard to clear react state and rely on original superadmin cookie
    window.location.href = "/superadmin";
  };

  const updateUserProfile = async (newName, newEmail) => {
    try {
      const res = await api.put("/users/profile", { name: newName, email: newEmail });
      if (res.data && res.data.user) {
        setUser((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            name: res.data.user.name,
            email: res.data.user.email,
          };
        });

        if (res.data.token) {
          localStorage.setItem("token", res.data.token);
          sessionStorage.setItem("accessToken", res.data.token);
        }

        return { success: true, message: res.data.message || "Profile updated successfully" };
      } else {
        throw new Error("Failed to update profile");
      }
    } catch (error) {
      console.error("updateUserProfile error:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, login, signup, logout, checkAuth, isLoading, isImpersonating, impersonate, exitImpersonation, updateUserProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
