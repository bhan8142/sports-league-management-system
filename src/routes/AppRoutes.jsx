import {
  BrowserRouter, Routes, Route, Navigate
} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

export function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner text="Authenticating..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  }
  return children;
}

// Auth
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import LeagueManagement from '../pages/admin/LeagueManagement';
import TeamManagement from '../pages/admin/TeamManagement';
import PlayerManagement from '../pages/admin/PlayerManagement';
import MatchManagement from '../pages/admin/MatchManagement';
import LiveScoreManagement from '../pages/admin/LiveScoreManagement';
import AdminStandings from '../pages/admin/AdminStandings';
import TicketManagement from '../pages/admin/TicketManagement';
import NewsManagement from '../pages/admin/NewsManagement';
import AdminNotifications from '../pages/admin/AdminNotifications';
import AdminSettings from '../pages/admin/AdminSettings';

// User
import HomePage from '../pages/user/HomePage';
import LeaguesPage from '../pages/user/LeaguesPage';
import TeamsPage from '../pages/user/TeamsPage';
import MatchesPage from '../pages/user/MatchesPage';
import StandingsPage from '../pages/user/StandingsPage';
import PlayersPage from '../pages/user/PlayersPage';
import TicketBookingPage from '../pages/user/TicketBookingPage';
import MyTicketsPage from '../pages/user/MyTicketsPage';
import NewsPage from '../pages/user/NewsPage';
import UserNotificationsPage from '../pages/user/UserNotificationsPage';
import UserProfile from '../pages/user/UserProfile';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/leagues" element={<ProtectedRoute requiredRole="admin"><LeagueManagement /></ProtectedRoute>} />
        <Route path="/admin/teams" element={<ProtectedRoute requiredRole="admin"><TeamManagement /></ProtectedRoute>} />
        <Route path="/admin/players" element={<ProtectedRoute requiredRole="admin"><PlayerManagement /></ProtectedRoute>} />
        <Route path="/admin/matches" element={<ProtectedRoute requiredRole="admin"><MatchManagement /></ProtectedRoute>} />
        <Route path="/admin/live-scores" element={<ProtectedRoute requiredRole="admin"><LiveScoreManagement /></ProtectedRoute>} />
        <Route path="/admin/standings" element={<ProtectedRoute requiredRole="admin"><AdminStandings /></ProtectedRoute>} />
        <Route path="/admin/tickets" element={<ProtectedRoute requiredRole="admin"><TicketManagement /></ProtectedRoute>} />
        <Route path="/admin/news" element={<ProtectedRoute requiredRole="admin"><NewsManagement /></ProtectedRoute>} />
        <Route path="/admin/notifications" element={<ProtectedRoute requiredRole="admin"><AdminNotifications /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute requiredRole="admin"><AdminSettings /></ProtectedRoute>} />

        {/* User Routes */}
        <Route path="/home" element={<ProtectedRoute requiredRole="user"><HomePage /></ProtectedRoute>} />
        <Route path="/leagues" element={<ProtectedRoute requiredRole="user"><LeaguesPage /></ProtectedRoute>} />
        <Route path="/teams" element={<ProtectedRoute requiredRole="user"><TeamsPage /></ProtectedRoute>} />
        <Route path="/matches" element={<ProtectedRoute requiredRole="user"><MatchesPage /></ProtectedRoute>} />
        <Route path="/standings" element={<ProtectedRoute requiredRole="user"><StandingsPage /></ProtectedRoute>} />
        <Route path="/players" element={<ProtectedRoute requiredRole="user"><PlayersPage /></ProtectedRoute>} />
        <Route path="/tickets/:matchId" element={<ProtectedRoute requiredRole="user"><TicketBookingPage /></ProtectedRoute>} />
        <Route path="/my-tickets" element={<ProtectedRoute requiredRole="user"><MyTicketsPage /></ProtectedRoute>} />
        <Route path="/news" element={<ProtectedRoute requiredRole="user"><NewsPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute requiredRole="user"><UserNotificationsPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute requiredRole="user"><UserProfile /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
