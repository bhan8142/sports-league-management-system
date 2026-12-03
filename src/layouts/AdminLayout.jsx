import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  FaTachometerAlt, FaTrophy, FaUsers, FaUserAlt, FaCalendarAlt,
  FaBroadcastTower, FaListOl, FaTicketAlt, FaNewspaper, FaBell,
  FaCog, FaSignOutAlt, FaFutbol, FaChevronLeft, FaChevronRight, FaBars
} from 'react-icons/fa';

const NAV_ITEMS = [
  { path: '/admin', label: 'Dashboard', icon: <FaTachometerAlt />, end: true },
  { path: '/admin/leagues', label: 'League Management', icon: <FaTrophy /> },
  { path: '/admin/teams', label: 'Team Management', icon: <FaUsers /> },
  { path: '/admin/players', label: 'Player Management', icon: <FaUserAlt /> },
  { path: '/admin/matches', label: 'Match & Fixtures', icon: <FaCalendarAlt /> },
  { path: '/admin/live-scores', label: 'Live Score', icon: <FaBroadcastTower /> },
  { path: '/admin/standings', label: 'Standings', icon: <FaListOl /> },
  { path: '/admin/tickets', label: 'Ticket Management', icon: <FaTicketAlt /> },
  { path: '/admin/news', label: 'News & Announcements', icon: <FaNewspaper /> },
  { path: '/admin/notifications', label: 'Notifications', icon: <FaBell /> },
  { path: '/admin/settings', label: 'Settings', icon: <FaCog /> },
];

export default function AdminLayout({ children, title }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const { getUnreadCount } = useNotification();
  const navigate = useNavigate();
  const unread = getUnreadCount('admin');
  const dropdownRef = useRef(null);

  const handleLogout = () => { logout(); navigate('/login'); };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="admin-layout">
      {/* Mobile overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Toggle button */}
        <button className="sidebar-toggle-btn" onClick={() => setCollapsed(c => !c)}>
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><FaFutbol /></div>
          <span className="sidebar-logo-text">SportsPro</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {NAV_ITEMS.slice(0, 7).map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              <span className="sidebar-nav-label">{item.label}</span>
              <span className="sidebar-tooltip">{item.label}</span>
            </NavLink>
          ))}
          <div className="sidebar-divider" />
          <div className="sidebar-section-label">Management</div>
          {NAV_ITEMS.slice(7).map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="sidebar-nav-icon">
                {item.icon}
                {item.path === '/admin/notifications' && unread > 0 && (
                  <span style={{ position: 'absolute', top: 8, right: collapsed ? 8 : 'auto', left: collapsed ? 'auto' : 150, background: 'var(--accent-red)', color: '#fff', fontSize: 9, minWidth: 16, height: 16, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px' }}>{unread}</span>
                )}
              </span>
              <span className="sidebar-nav-label">{item.label}</span>
              <span className="sidebar-tooltip">{item.label}</span>
            </NavLink>
          ))}
          <div className="sidebar-divider" />
          <button className="sidebar-nav-item" style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left' }} onClick={handleLogout}>
            <span className="sidebar-nav-icon"><FaSignOutAlt /></span>
            <span className="sidebar-nav-label">Logout</span>
            <span className="sidebar-tooltip">Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <div className={`admin-main ${collapsed ? 'collapsed' : ''}`}>
        {/* Header */}
        <header className="admin-header">
          <div className="admin-header-left">
            <button className="header-btn" onClick={() => setMobileOpen(o => !o)} style={{ display: 'none' }} id="mobile-toggle">
              <FaBars />
            </button>
            <span className="admin-page-title">{title || 'Dashboard'}</span>
          </div>
          <div className="admin-header-right">
            <NavLink to="/admin/notifications" className="header-btn">
              <FaBell />
              {unread > 0 && <span className="header-badge">{unread}</span>}
            </NavLink>
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <div
                className="admin-user-menu"
                onClick={() => setDropdownOpen(o => !o)}
                style={{ cursor: 'pointer' }}
              >
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=admin`}
                  alt={user?.name}
                  className="avatar-sm"
                  style={{ borderRadius: '50%', width: 32, height: 32 }}
                />
                <div>
                  <div className="admin-user-name">{user?.name}</div>
                  <div className="admin-user-role">Administrator</div>
                </div>
                <span style={{ color: '#94a3b8', fontSize: 10, marginLeft: 4 }}>▼</span>
              </div>

              {/* Dropdown */}
              {dropdownOpen && (
                <div style={{
                  position: 'absolute', top: '110%', right: 0,
                  background: '#1e293b', border: '1px solid #334155',
                  borderRadius: 10, minWidth: 180, zIndex: 999,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  overflow: 'hidden',
                }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #334155' }}>
                    <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 13 }}>{user?.name}</div>
                    <div style={{ color: '#64748b', fontSize: 11 }}>{user?.email}</div>
                  </div>
                  <button
                    onClick={() => { setDropdownOpen(false); navigate('/admin/settings'); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      width: '100%', background: 'none', border: 'none',
                      padding: '10px 16px', color: '#94a3b8', fontSize: 13,
                      cursor: 'pointer', textAlign: 'left',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#0f172a'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <FaCog style={{ color: '#0ea5e9' }} /> Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      width: '100%', background: 'none', border: 'none',
                      padding: '10px 16px', color: '#f87171', fontSize: 13,
                      cursor: 'pointer', textAlign: 'left',
                      borderTop: '1px solid #334155',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#0f172a'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

