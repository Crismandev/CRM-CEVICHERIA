import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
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

// Guard para rutas exclusivas de Administrador
const AdminRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAdmin) {
      showToast('Acceso denegado. Se requieren permisos de Administrador.', 'error');
      navigate('/', { replace: true });
    }
  }, [isAdmin, loading, navigate, showToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return isAdmin ? <>{children}</> : null;
};

// Componente principal de enrutamiento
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
    return <LoginPage />;
  }

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<POSPage />} />
        <Route path="/cocina" element={<KitchenPage />} />
        <Route path="/ordenes" element={<OrdersPage />} />
        <Route path="/inventario" element={<InventoryPage />} />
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
