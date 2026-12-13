import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { isDemoMode } from '../demo/mode';
import { personaByRole, type DemoRole } from '../demo/personas';
import { clearDemoUser, readDemoUser, writeDemoUser } from '../demo/session';
import { resetDemoState } from '../demo/store';

export type UserRole = DemoRole | 'admin' | 'mesero';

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
  demoMode: boolean;
  isAdmin: boolean;
  isCajero: boolean;
  isMozo: boolean;
  isCocina: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  switchRole: (rol: DemoRole) => void;
  resetDemo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const demoMode = isDemoMode();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (demoMode) {
      const session = readDemoUser();
      if (session) {
        setUser(session);
        setRole(session.rol);
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
      return;
    }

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
  }, [demoMode]);

  const login = async (email: string, password: string) => {
    if (demoMode) {
      throw new Error('La demo no usa contraseñas. Elige un rol para explorar.');
    }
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
    if (demoMode) {
      clearDemoUser();
      api.clearAuth();
      setUser(null);
      setRole(null);
      return;
    }
    api.clearAuth();
    setUser(null);
    setRole(null);
  };

  const switchRole = (rol: DemoRole) => {
    if (!demoMode) return;
    const persona = personaByRole(rol);
    const session = {
      id: persona.id,
      email: persona.email,
      nombre: persona.nombre,
      rol: persona.rol,
    };
    writeDemoUser(session);
    setUser(session);
    setRole(persona.rol);
  };

  const resetDemo = () => {
    if (!demoMode) return;
    resetDemoState();
    window.location.reload();
  };

  const isAdmin = role === 'ADMINISTRADOR' || role === 'admin';
  const isCajero = role === 'CAJERO';
  const isMozo = role === 'MOZO' || role === 'mesero';
  const isCocina = role === 'COCINA';

  const value = {
    user,
    role,
    loading,
    demoMode,
    isAdmin,
    isCajero,
    isMozo,
    isCocina,
    login,
    logout,
    switchRole,
    resetDemo,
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
