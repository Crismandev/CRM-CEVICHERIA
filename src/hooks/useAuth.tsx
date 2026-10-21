import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

export type UserRole = 'ADMINISTRADOR' | 'CAJERO' | 'MOZO' | 'admin' | 'mesero';

export interface AuthUser {
  id: string | number;
  email: string;
  nombre?: string;
  rol: UserRole;
}

interface AuthContextType {
  user: AuthUser | null;
  role: UserRole | null;
  loading: boolean;
  isAdmin: boolean;
  isCajero: boolean;
  isMozo: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('cevicheria_user') || localStorage.getItem('pos_user');
    const token = localStorage.getItem('cevicheria_jwt') || localStorage.getItem('pos_token');

    if (storedUser && token) {
      try {
        const parsed = JSON.parse(storedUser);
        const normalRole = ((parsed.rol || 'MOZO') as string).toUpperCase() as UserRole;
        setUser({
          id: parsed.id || parsed.idUsuario || 1,
          email: parsed.email,
          nombre: parsed.nombre || parsed.email?.split('@')[0],
          rol: normalRole,
        });
        setRole(normalRole);
      } catch (e) {
        console.error('Error parseando datos de sesión:', e);
        api.clearAuth();
        setUser(null);
        setRole(null);
      }
    } else {
      api.clearAuth();
      setUser(null);
      setRole(null);
    }
    setLoading(false);

    const handleUnauthorized = () => {
      api.clearAuth();
      setUser(null);
      setRole(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    window.addEventListener('auth_logout', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
      window.removeEventListener('auth_logout', handleUnauthorized);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.login(email, password);
      const usuario = data.usuario;
      const normalRole = ((usuario.rol || 'MOZO') as string).toUpperCase() as UserRole;
      const authUser: AuthUser = {
        id: usuario.id || usuario.idUsuario || 1,
        email: usuario.email,
        nombre: usuario.nombre || usuario.email.split('@')[0],
        rol: normalRole,
      };
      api.setAuth(data.token, usuario);
      setUser(authUser);
      setRole(normalRole);
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    api.clearAuth();
    setUser(null);
    setRole(null);
  };

  const isAdmin = role === 'ADMINISTRADOR' || role === 'admin';
  const isCajero = role === 'CAJERO';
  const isMozo = role === 'MOZO' || role === 'mesero';

  const value = {
    user,
    role,
    loading,
    isAdmin,
    isCajero,
    isMozo,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
