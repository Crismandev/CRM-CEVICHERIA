import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { CartProvider } from './hooks/useCart';
import { ToastProvider, useToast } from './hooks/useToast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ConfirmProvider } from './hooks/useConfirm';
import { MainLayout } from './layouts/MainLayout';
import { POSPage } from './pages/POSPage';
import { InventoryPage } from './pages/InventoryPage';
import { OrdersPage } from './pages/OrdersPage';
import { LoginPage } from './pages/LoginPage';
import { UsersPage } from './pages/UsersPage';
import { KitchenPage } from './pages/KitchenPage';
import { WatsonAssistantChat } from './components/common/WatsonAssistantChat';
import { DemoRolePicker } from './components/demo/DemoRolePicker';
import { isDemoMode } from './demo/mode';

const Spinner: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-900">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
  </div>
);

const AdminRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin, loading, demoMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAdmin) {
      if (!demoMode) {
        showToast('Acceso denegado. Se requieren permisos de Administrador.', 'error');
      }
      navigate('/', { replace: true });
    }
  }, [isAdmin, loading, demoMode, navigate, showToast]);

  if (loading) return <Spinner />;
  return isAdmin ? <>{children}</> : null;
};

const InventoryRoute: React.FC = () => {
  const { isAdmin, isCajero, loading, demoMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAdmin && !isCajero) {
      if (!demoMode) {
        showToast('Acceso denegado. Inventario disponible para administración y caja.', 'error');
      }
      navigate('/', { replace: true });
    }
  }, [isAdmin, isCajero, loading, demoMode, navigate, showToast]);

  if (loading) return <Spinner />;
  return isAdmin || isCajero ? <InventoryPage /> : null;
};

const RoleHome: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isCocina } = useAuth();
  const location = useLocation();
  if (isCocina && location.pathname !== '/cocina') {
    return <Navigate to="/cocina" replace />;
  }
  return <>{children}</>;
};

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  if (!user) {
    return isDemoMode() ? <DemoRolePicker /> : <LoginPage />;
  }

  return (
    <MainLayout>
      <RoleHome>
        <Routes>
          <Route path="/" element={<POSPage />} />
          <Route path="/cocina" element={<KitchenPage />} />
          <Route path="/ordenes" element={<OrdersPage />} />
          <Route path="/inventario" element={<InventoryRoute />} />
          <Route
            path="/usuarios"
            element={
              <AdminRouteGuard>
                <UsersPage />
              </AdminRouteGuard>
            }
          />
          <Route path="*" element={<POSPage />} />
        </Routes>
      </RoleHome>
      <WatsonAssistantChat />
    </MainLayout>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ConfirmProvider>
          <AuthProvider>
            <CartProvider>
              <AppContent />
            </CartProvider>
          </AuthProvider>
        </ConfirmProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
