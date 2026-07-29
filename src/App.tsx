import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Home from '@/pages/Home';
import CollectionDetail from '@/pages/CollectionDetail';
import AdminLogin from '@/pages/admin/Login';
import Dashboard from '@/pages/admin/Dashboard';
import AdminCollections from '@/pages/admin/Collections';
import CollectionEdit from '@/pages/admin/CollectionEdit';
import AdminCategories from '@/pages/admin/Categories';
import AdminMedia from '@/pages/admin/Media';
import AdminSettings from '@/pages/admin/Settings';
import ProtectedRoute from '@/components/ProtectedRoute';
import PageTransition from '@/components/PageTransition';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition pageKey="home"><Home /></PageTransition>} />
        <Route path="/collection/:id" element={<PageTransition pageKey="collection"><CollectionDetail /></PageTransition>} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/collections" element={<ProtectedRoute><AdminCollections /></ProtectedRoute>} />
        <Route path="/admin/collections/new" element={<ProtectedRoute><CollectionEdit /></ProtectedRoute>} />
        <Route path="/admin/collections/:id/edit" element={<ProtectedRoute><CollectionEdit /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute><AdminCategories /></ProtectedRoute>} />
        <Route path="/admin/media" element={<ProtectedRoute><AdminMedia /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
        <Route path="*" element={<PageTransition pageKey="home"><Home /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  );
}
