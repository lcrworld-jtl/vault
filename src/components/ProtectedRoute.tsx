/**
 * 路由守卫：未登录跳转到登录页
 */
import { Navigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useStore((s) => s.token);
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}
