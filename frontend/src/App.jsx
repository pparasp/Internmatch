import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import InternshipsPage from './pages/InternshipsPage';
import InternshipDetail from './pages/InternshipDetail';
import ApplicationsPage from './pages/ApplicationsPage';
import ProfilePage from './pages/ProfilePage';
import RoadmapPage from './pages/RoadmapPage';
import MatchesPage from './pages/MatchesPage';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user ? children : <Navigate to="/login" replace />;
};

const PublicOnly = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

const PageLoader = () => (
  <div className="min-h-screen bg-surface-900 flex items-center justify-center">
    <div className="relative">
      <div className="w-12 h-12 rounded-full border-2 border-brand-600/30 border-t-brand-500 animate-spin" />
      <div className="absolute inset-0 rounded-full blur-md bg-brand-600/20 animate-pulse-slow" />
    </div>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route path="/internships" element={<Layout><InternshipsPage /></Layout>} />
        <Route path="/internships/:id" element={<Layout><InternshipDetail /></Layout>} />

        {/* Protected */}
        <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/applications" element={<ProtectedRoute><Layout><ApplicationsPage /></Layout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute><Layout><RoadmapPage /></Layout></ProtectedRoute>} />
        <Route path="/matches" element={<ProtectedRoute><Layout><MatchesPage /></Layout></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
