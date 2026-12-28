import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../hooks/useAuth';
import { useBusiness } from '../hooks/useBusiness';
import { DemoBadge, RoleSwitcher } from '../components/demo/DemoChrome';
import {
  ChefHat, ShoppingBag, Package, LogOut, UtensilsCrossed,
  History, ShieldAlert, Users, Menu, X, Shield, Wallet, Settings
} from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { showToast } = useToast();
  const { user, role, isAdmin, isCajero, isCocina, logout, demoMode } = useAuth();
  const { business } = useBusiness();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogoutClick = async () => {
    try {
      await logout();
      showToast(demoMode ? 'Elige otro rol para seguir explorando.' : 'Sesión cerrada correctamente.', 'info');
    } catch (err) {
      showToast('Error al cerrar sesión.', 'error');
    }
  };

  const navigation = isCocina
    ? [{ name: 'Monitor de Cocina', href: '/cocina', icon: ChefHat }]
    : [
        { name: 'Punto de Venta', href: '/', icon: ShoppingBag },
        { name: 'Monitor de Cocina', href: '/cocina', icon: ChefHat },
        { name: 'Historial / Ventas', href: '/ordenes', icon: History },
        ...(isAdmin || isCajero
          ? [{ name: isAdmin ? 'Inventario / Platos' : 'Consulta de Stock', href: '/inventario', icon: Package }]
          : []),
        ...(isAdmin
          ? [
              { name: 'Gestión de Personal', href: '/usuarios', icon: Users },
              { name: 'Configuración', href: '/configuracion', icon: Settings },
            ]
          : []),
      ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans antialiased overflow-hidden">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 xl:hidden transition-opacity duration-200"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed xl:relative inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col border-r border-slate-800 flex-shrink-0 select-none
        transform xl:transform-none transition-transform duration-250 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}
      `}>
        <div className="p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg shrink-0">
              <UtensilsCrossed className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-sm uppercase tracking-wider leading-none text-white truncate">{business.nombre}</h1>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 block truncate">{business.subtitulo}</span>
              {demoMode && <DemoBadge className="mt-2" />}
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="xl:hidden min-h-10 min-w-10 inline-flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            title="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto min-h-0">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 min-h-11 px-4 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-150 ${
                  isActive
                    ? 'bg-slate-800 text-white border-l-4 border-emerald-500'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {demoMode && (
          <div className="hidden xl:block px-4 pb-3">
            <RoleSwitcher onDone={() => setIsSidebarOpen(false)} />
          </div>
        )}

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 flex flex-col gap-2 bg-slate-950/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              {isAdmin ? (
                <ShieldAlert className="h-4.5 w-4.5 text-amber-500 flex-shrink-0" />
              ) : isCajero ? (
                <Wallet className="h-4.5 w-4.5 text-blue-400 flex-shrink-0" />
              ) : isCocina ? (
                <ChefHat className="h-4.5 w-4.5 text-orange-400 flex-shrink-0" />
              ) : (
                <Shield className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0" />
              )}
              <div className="truncate">
                <span className="font-bold text-slate-200 block truncate leading-none">
                  {user?.nombre || user?.email?.split('@')[0] || 'Usuario'}
                </span>
                <span className="text-[10px] font-extrabold uppercase text-emerald-400 block mt-1 tracking-wider">
                  {role?.toUpperCase() || 'MOZO'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              className="min-h-10 min-w-10 inline-flex items-center justify-center text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title={demoMode ? 'Volver a elegir rol' : 'Cerrar sesión'}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="xl:hidden bg-slate-900 text-white px-4 py-3 flex flex-col gap-2 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="min-h-10 min-w-10 inline-flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                title="Abrir menú"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="font-black text-sm uppercase tracking-wider truncate">{business.nombre}</span>
            </div>
            {demoMode ? <DemoBadge /> : (
              <span className="text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase">
                {role?.toUpperCase()}
              </span>
            )}
          </div>
          {demoMode && <RoleSwitcher tone="dark" />}
        </header>

        <main className="flex-1 overflow-hidden relative min-h-0">
          {children}
        </main>
      </div>
    </div>
  );
};
