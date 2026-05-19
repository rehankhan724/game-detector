import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function RoleGuard({ 
  allowedRoles, 
  children, 
  redirect = false, 
  redirectTo = "/not-authorized" 
}) {
  const { user, isLoading } = useAuth();

  // While checking auth details, render a spinner
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-3">
        <div className="w-10 h-10 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
        <span className="text-gray-400 text-sm font-medium">Verifying authorization...</span>
      </div>
    );
  }

  // If there's no user, always redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Superadmin bypasses all role restrictions
  const hasAccess = user.role === "superadmin" || (allowedRoles && allowedRoles.includes(user.role));

  if (hasAccess) {
    return <>{children}</>;
  }

  // If not authorized, redirect or return null
  if (redirect) {
    return <Navigate to={redirectTo} replace />;
  }

  return null;
}
