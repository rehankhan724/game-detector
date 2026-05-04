import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on app startup
    validateAuth();
    
    // Add auto-logout on browser tab close
    const handleBeforeUnload = () => {
      // Attempt to logout when tab closes
      navigator.sendBeacon('/api/auth/logout');
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const clearExistingTokens = () => {
    // Clear any existing tokens to prevent auto-login
    sessionStorage.removeItem('accessToken');
    // Note: We can't directly clear HTTP-only cookies from frontend
    // The backend will handle invalidating them on the next request
  };

  const validateAuth = async () => {
    try {
      // Check if user has a valid session by calling /auth/me
      const res = await api.get('/auth/me');
      
      // Only set user if validation succeeds and user data is valid
      if (res.data && res.data.user && res.data.user.id && res.data.user.email) {
        setUser(res.data.user);
        
        // Store token in sessionStorage for socket authentication
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
          const [name, value] = cookie.trim().split('=');
          if (name === 'accessToken') {
            sessionStorage.setItem('accessToken', value);
            break;
          }
        }
      } else {
        setUser(null);
        sessionStorage.removeItem('accessToken');
      }
    } catch (error) {
      // Any error means user is not authenticated - handle 401 vs other errors
      console.log('🚨 Auth validation failed:', error.response?.status || error.message);
      setUser(null);
      sessionStorage.removeItem('accessToken');
      // CRITICAL: Always set isLoading to false, even on authentication failure
      // This prevents infinite loading state and allows proper redirect to login
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      
      if (res.data.user) {
        setUser(res.data.user);
        
        // Store token in sessionStorage for socket authentication
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
          const [name, value] = cookie.trim().split('=');
          if (name === 'accessToken') {
            sessionStorage.setItem('accessToken', value);
            break;
          }
        }
        
        return { success: true, user: res.data.user };
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      setUser(null);
      sessionStorage.removeItem('accessToken');
      throw error;
    }
  };

  const signup = async (name, email, password) => {
    try {
      const res = await api.post('/auth/signup', { name, email, password });
      return res.data;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error);
    } finally {
      setUser(null);
      sessionStorage.removeItem('accessToken');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);