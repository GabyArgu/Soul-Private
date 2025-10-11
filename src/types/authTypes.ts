import type { Administrador } from "@/interfaces/administrador";

export interface AuthContextType {
  isAuthenticated: boolean;
  user: Administrador | null;
  login: (userData: Administrador) => void;
  logout: () => void;
  isLoading: boolean;
}