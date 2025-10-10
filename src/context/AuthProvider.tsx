// src/context/AuthProvider.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import type { AuthContextType } from '@/types/authTypes';

// Clave para guardar el token en localStorage
const AUTH_TOKEN_KEY = 'admin_auth_token';
const USERNAME_KEY = 'admin_username';

// ÚNICA exportación pública del archivo
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const storedUsername = localStorage.getItem(USERNAME_KEY);
    
    if (token && storedUsername) {
      setIsAuthenticated(true);
      setUser({ username: storedUsername });
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((token: string, username: string) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(USERNAME_KEY, username);
    setIsAuthenticated(true);
    setUser({ username });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  const value: AuthContextType = { 
    isAuthenticated, 
    user, 
    login, 
    logout, 
    isLoading 
  };

  return (
    <AuthContext.Provider value={value}>
      {isLoading ? <div>Cargando autenticación...</div> : children}
    </AuthContext.Provider>
  );
};