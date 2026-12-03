import { Navigate, Outlet } from 'react-router';
import { useAuth } from './context/UseAuthContext';

export default function ProtectedRoute({ adminOnly = false }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#FAF8F9] text-[#2C242C]">
        <h1 className="text-xl font-serif">Cargando aplicación...</h1>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si la ruta es solo para admin y el usuario no lo es, lo mandamos al catálogo
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}