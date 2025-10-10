// src/context/AuthContext.ts
import { createContext } from 'react';
import type { AuthContextType } from '@/types/authTypes';

// Solo exporta el contexto, sin lógica
export const AuthContext = createContext<AuthContextType | undefined>(undefined);