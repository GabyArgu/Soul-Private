// src/context/authTypes.ts

// Mueve la interfaz aquí para ser usada en AuthProvider y useAuth
export interface AuthContextType {
  isAuthenticated: boolean;
  user: { username: string } | null;
  login: (token: string, username: string) => void;
  logout: () => void;
  isLoading: boolean;
}