// src/context/AuthProvider.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import type { AuthContextType } from '@/types/authTypes';
import type { Administrador } from '@/interfaces/administrador';
import { useNavigate } from '@tanstack/react-router';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<Administrador | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const verifyAuth = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:3000/api/auth/profile', {
          credentials: 'include' // Envía cookies automáticamente
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.data.admin);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Auth verification failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuth();
  }, []);

  const login = useCallback((userData: Administrador) => {
    // No guardamos token, las cookies httpOnly se envían automáticamente
    setUser(userData);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      // Llamar al endpoint de logout para limpiar la cookie
      await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        credentials: 'include' // Importante para enviar cookies
      });

    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      navigate({ to: '/login' });
    }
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