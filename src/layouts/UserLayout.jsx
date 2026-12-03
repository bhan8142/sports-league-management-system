import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  FaFutbol, FaBell, FaUserCircle, FaSignOutAlt, FaBars, FaTimes,
  FaHome, FaTrophy, FaUsers, FaCalendarAlt, FaListOl, FaTicketAlt,
  FaNewspaper, FaUserAlt
} from 'react-icons/fa';

const NAV_LINKS = [
  { path: '/home', label: 'Home', icon: <FaHome /> },
  { path: '/leagues', label: 'Leagues', icon: <FaTrophy /> },
  { path: '/teams', label: 'Teams', icon: <FaUsers /> },
  { path: '/matches', label: 'Matches', icon: <FaCalendarAlt /> },
  { path: '/standings', label: 'Standings', icon: <FaListOl /> },
  { path: '/players', label: 'Players', icon: <FaUserAlt /> },
  { path: '/news', label: 'News', icon: <FaNewspaper /> },
  { path: '/my-tickets', label: 'My Tickets', icon: <FaTicketAlt /> },
];

export default function UserLayout({ children }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { getUnreadCount } = useNotification();
  const navigate = useNavigate();
  const unread = getUnreadCount('user');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="user-layout">
      {/* Navbar */}
      <nav className={`user-navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="user-navbar-inner">
          {/* Logo */}
          <NavLink to="/home" className="navbar-logo">
            <div className="navbar-logo-icon"><FaFutbol /></div>
            <span className="navbar-logo-text">SportsPro</span>
          </NavLink>

          {/* Desktop Nav */}
          <ul className="navbar-nav">
            {NAV_LINKS.map(link => (
              <li key={link.path}>
                <NavLink to={link.path} className={({ isActive }) => `navbar-nav-link ${isActive ? 'active' : ''}`}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="navbar-actions">
            <NavLink to="/notifications" className="navbar-notification-btn">
              <FaBell size={16} />
              {unread > 0 && <span className="nav-badge">{unread}</span>}
            </NavLink>
            <NavLink to="/profile" className="navbar-user">
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=user`}
                alt={user?.name}
                style={{ width: 28, height: 28, borderRadius: '50%' }}
              />
              <span className="navbar-user-name">{user?.name?.split(' ')[0]}</span>
            </NavLink>
            <button className="navbar-toggle" onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={`navbar-mobile-menu ${menuOpen ? 'open' : ''}`}>
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `navbar-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              {link.icon} {link.label}
            </NavLink>
          ))}
          <NavLink to="/notifications" className="navbar-nav-link" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FaBell /> Notifications {unread > 0 && <span className="nav-badge" style={{ position: 'static' }}>{unread}</span>}
          </NavLink>
          <button
            className="navbar-nav-link"
            onClick={handleLogout}
            style={{ background: 'none', border: 'none', textAlign: 'left', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: 8, width: '100%', cursor: 'pointer' }}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className="user-content">{children}</main>

      {/* Footer */}
      <footer className="user-footer">
        <div className="footer-inner">
          <div className="row">
            <div className="col-md-4 mb-4 mb-md-0">
              <div className="footer-logo-section">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div className="navbar-logo-icon"><FaFutbol /></div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>SportsPro</span>
                </div>
              </div>
              <p className="footer-desc">The premier sports management platform bringing fans closer to the action with live scores, standings, and ticket booking.</p>
            </div>
            <div className="col-md-2 mb-4 mb-md-0">
              <h6 className="footer-heading">Leagues</h6>
              <ul className="footer-links">
                <li><NavLink to="/leagues">All Leagues</NavLink></li>
                <li><NavLink to="/standings">Standings</NavLink></li>
                <li><NavLink to="/matches">Fixtures</NavLink></li>
              </ul>
            </div>
            <div className="col-md-2 mb-4 mb-md-0">
              <h6 className="footer-heading">Teams</h6>
              <ul className="footer-links">
                <li><NavLink to="/teams">All Teams</NavLink></li>
                <li><NavLink to="/players">Players</NavLink></li>
              </ul>
            </div>
            <div className="col-md-2 mb-4 mb-md-0">
              <h6 className="footer-heading">Tickets</h6>
              <ul className="footer-links">
                <li><NavLink to="/matches">Buy Tickets</NavLink></li>
                <li><NavLink to="/my-tickets">My Tickets</NavLink></li>
              </ul>
            </div>
            <div className="col-md-2">
              <h6 className="footer-heading">More</h6>
              <ul className="footer-links">
                <li><NavLink to="/news">News</NavLink></li>
                <li><NavLink to="/profile">Profile</NavLink></li>
                <li><a href="#" onClick={handleLogout}>Logout</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p className="footer-copyright">Â© 2024 SportsPro. All rights reserved.</p>
            <p className="footer-copyright">Built with â¤ï¸ for Sports Fans</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

