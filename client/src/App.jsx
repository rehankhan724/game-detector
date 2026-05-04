import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// ✅ ONLY ONE IMPORT (CORRECT)
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import CheckGame from './pages/CheckGame';
import History from './pages/History';
import Profile from './pages/Profile';
import GameDetails from './pages/GameDetails';
import Chat from './components/chat/Chat';
import './index.css';

// ✅ Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666',
        flexDirection: 'column',
        gap: '20px'
      }}>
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

// ✅ Public Route
const PublicRoute = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666',
        flexDirection: 'column',
        gap: '20px'
      }}>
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

// ✅ Routes
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="check" element={<CheckGame />} />
        <Route path="game/:gameId" element={<GameDetails />} />
        <Route path="history" element={<History />} />
        <Route path="profile" element={<Profile />} />
        <Route path="chat" element={<Chat />} />
      </Route>
    </Routes>
  );
}

// ✅ MAIN APP
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;