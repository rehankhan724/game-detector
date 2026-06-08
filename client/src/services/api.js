import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_BASE_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Extremely important for sending/receiving cookies
  timeout: 15000,
});

// REQUEST INTERCEPTOR - Injects impersonation token if present
api.interceptors.request.use((config) => {
  const impersonationToken = sessionStorage.getItem('impersonationToken');
  if (impersonationToken) {
    config.headers.Authorization = `Bearer ${impersonationToken}`;
  }
  return config;
});

// �️ PATH-AWARE INTERCEPTOR - Prevents infinite reload loops
api.interceptors.response.use(
  (response) => response, // Pass through successful responses
  async (error) => {
    const originalRequest = error.config;
    
    // If we get a 401 Unauthorized and this is not a retry attempt
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Prevent infinite loop: mark this request as retried
      originalRequest._retry = true;
      
      // Don't try to refresh if the original request was the refresh endpoint itself
      if (originalRequest.url?.includes('/auth/refresh')) {
        console.log('🔄 Refresh endpoint failed, clearing storage');
        sessionStorage.clear();
        localStorage.clear();
        // CRITICAL: Only redirect if NOT already on login/register pages
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/signup') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
      
      try {
        console.log('🔄 Access token expired, trying refresh...');
        const newAccessToken = await refreshAccessToken();
        
        // Update the authorization header for the original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        
        // Retry the original request with the new token
        return api(originalRequest);
      } catch (refreshError) {
        console.log('❌ Token refresh failed, clearing storage');
        // CRITICAL: Clear storage and only redirect if NOT already on login/register pages
        sessionStorage.clear();
        localStorage.clear();
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/signup') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    // If this is already a retry or other error, just reject
    return Promise.reject(error);
  }
);

// 🔄 REFRESH TOKEN HELPER (Prevents infinite loop)
export const refreshAccessToken = async () => {
  try {
    // Make request to refresh endpoint - cookies are sent automatically with withCredentials
    const response = await api.post('/auth/refresh');
    
    // Store new access token in sessionStorage for socket authentication
    if (response.data.accessToken) {
      sessionStorage.setItem('accessToken', response.data.accessToken);
    }
    
    return response.data.accessToken;
  } catch (error) {
    console.error('❌ Token refresh failed:', error);
    throw error;
  }
};

// 📋 Get all users
export const getUsers = async () => {
  try {
    const response = await api.get('/users');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

export default api;
