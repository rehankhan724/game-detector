import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// âœ… ONLY ONE IMPORT (CORRECT)
import { AuthProvider, useAuth } from "./contexts/AuthContext";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import CheckGame from "./pages/CheckGame";
import Profile from "./pages/Profile";
import GameDetails from "./pages/GameDetails";
import Chat from "./components/chat/Chat";
import UsersList from "./pages/UsersList";
import AddGame from "./pages/AddGame";
import BillingDashboard from "./pages/BillingDashboard";
import Premium from "./pages/Premium";
import DemoPayment from "./pages/DemoPayment";
import Settings from "./pages/Settings";
import AdminRoute from "./components/AdminRoute";
import SuperAdminRoute from "./components/SuperAdminRoute";
import PremiumRoute from "./components/PremiumRoute";
import SuperadminDashboard from "./pages/SuperadminDashboard";
import RoleGuard from "./components/Auth/RoleGuard";
import NotAuthorized from "./pages/NotAuthorized";
import BuildPC from "./pages/BuildPC";
import { Toaster } from "react-hot-toast";
import "./index.css";

// âœ… Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "18px",
          color: "#666",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span>Checking authentication...</span>
      </div>
    );
  }

  // If no user, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // User is authenticated, render the protected component
  return children;
};

// âœ… Public Route
const PublicRoute = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "18px",
          color: "#666",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <span>Checking authentication...</span>
      </div>
    );
  }

  // If user is already authenticated, redirect to home
  if (user) {
    return <Navigate to="/" replace />;
  }

  // User is not authenticated, render the public component
  return children;
};

// âœ… Routes
function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route
          path="check"
          element={
            <PremiumRoute>
              <CheckGame />
            </PremiumRoute>
          }
        />
        <Route path="game/:gameId" element={<GameDetails />} />
        <Route path="add-game" element={<AddGame />} />
        <Route path="history" element={<BillingDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route
          path="chat"
          element={
            <RoleGuard allowedRoles={["user", "best_employee", "tester", "qa", "superadmin"]} redirect={true}>
              <PremiumRoute>
                <Chat />
              </PremiumRoute>
            </RoleGuard>
          }
        />
        <Route
          path="users"
          element={
            <AdminRoute>
              <UsersList />
            </AdminRoute>
          }
        />
        <Route
          path="superadmin"
          element={
            <RoleGuard allowedRoles={["manager", "team_leader", "superadmin"]} redirect={true}>
              <SuperadminDashboard />
            </RoleGuard>
          }
        />
        <Route path="premium" element={<Premium />} />
        <Route path="demo-payment" element={<DemoPayment />} />
        <Route path="build-pc" element={<BuildPC />} />
        <Route path="not-authorized" element={<NotAuthorized />} />
      </Route>
    </Routes>
  );
}

// âœ… MAIN APP
function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
