import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function SuperAdminRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "50vh",
          fontSize: "18px",
          color: "#666",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        <span>Checking permissions...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check for superadmin role
  if (user.role !== "superadmin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
