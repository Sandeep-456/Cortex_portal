import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUserStatus } from '../api/authService';
import { logoutUser as performLogout } from '../utils/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await getUserStatus();
      setUser(userData);
      return userData;
    } catch (err) {
      console.error("Error fetching user status:", err);
      // If status is 401/403, it means unauthorized/unauthenticated
      if (err.message.includes("401") || err.message.includes("403")) {
        setUser(null); // Ensure user is null if unauthorized
      } else {
        setError(err);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const refreshUser = async () => {
    return fetchUser();
  };

  const logout = async () => {
    await performLogout();
    setUser(null);
    setError(null);
  };

  const isAuthenticated = !!user;

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    refreshUser,
    logout,
    setUser // Allow setting user directly for things like PhotoCaptureMedia
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
