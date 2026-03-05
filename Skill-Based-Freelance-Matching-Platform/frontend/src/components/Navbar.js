// frontend/src/components/Navbar.js
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  LogOut, 
  Menu, 
  X, 
  Briefcase, 
  Plus,
  Home,
  Search,
  Shield,
  Settings,
  BarChart3
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileOpen(false);
  };

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/projects', label: 'Projects', icon: Search }
  ];

  const getUserItems = () => {
    if (!user) return [];
    
    const baseItems = [
      { path: '/dashboard', label: 'Dashboard', icon: Briefcase }
    ];

    // Add role-specific items
    if (user.role === 'client') {
      baseItems.push({ path: '/create-project', label: 'Post Project', icon: Plus });
    }

    if (user.role === 'admin') {
      baseItems.push(
        { path: '/admin', label: 'Admin Panel', icon: Shield },
        { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 }
      );
    }

    return baseItems;
  };

  const userItems = getUserItems();

  const getNavLinkClass = (path) => {
    const isActive = location.pathname === path;
    let baseClass = `nav-link ${isActive ? 'active' : ''}`;
    
    // Special styling for admin links
    if (user?.role === 'admin' && (path.includes('/admin') || path === '/admin')) {
      baseClass += ' admin-link';
    }
    
    return baseClass;
  };

  const getUserRoleBadge = () => {
    if (!user) return null;
    
    const roleColors = {
      client: 'role-client',
      freelancer: 'role-freelancer',
      admin: 'role-admin'
    };
    
    const roleLabels = {
      client: 'Client',
      freelancer: 'Freelancer',
      admin: 'Admin'
    };

    return (
      <span className={`role-badge ${roleColors[user.role]}`}>
        {roleLabels[user.role]}
      </span>
    );
  };

  return (
    <motion.nav 
      className="navbar"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="logo-text"
          >
            <Briefcase size={24} className="logo-icon" />
            FreelanceHub
          </motion.div>
        </Link>

        {/* Desktop Menu */}
        <div className="nav-menu desktop-menu">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={getNavLinkClass(item.path)}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="nav-link-content"
              >
                <item.icon size={18} />
                {item.label}
              </motion.div>
            </Link>
          ))}

          {userItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={getNavLinkClass(item.path)}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="nav-link-content"
              >
                <item.icon size={18} />
                {item.label}
              </motion.div>
            </Link>
          ))}
        </div>

        {/* User Menu or Auth Links */}
        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="user-button"
              >
                <div className="user-avatar">
                  {user.profile?.avatar ? (
                    <img src={user.profile.avatar} alt={user.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {user.role === 'admin' ? (
                        <Shield size={20} />
                      ) : (
                        <User size={20} />
                      )}
                    </div>
                  )}
                </div>
                <div className="user-info">
                  <span className="user-name">{user.name}</span>
                  {getUserRoleBadge()}
                </div>
              </motion.button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="profile-dropdown"
                  >
                    <div className="dropdown-header">
                      <div className="dropdown-user-info">
                        <strong>{user.name}</strong>
                        <span className="dropdown-email">{user.email}</span>
                      </div>
                    </div>
                    
                    <div className="dropdown-divider"></div>
                    
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <User size={16} />
                      Profile Settings
                    </Link>

                    {user.role === 'admin' && (
                      <>
                        <Link
                          to="/admin"
                          className="dropdown-item admin-dropdown-item"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Shield size={16} />
                          Admin Dashboard
                        </Link>
                        <Link
                          to="/admin/settings"
                          className="dropdown-item admin-dropdown-item"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Settings size={16} />
                          Platform Settings
                        </Link>
                      </>
                    )}
                    
                    <div className="dropdown-divider"></div>
                    
                    <button
                      onClick={handleLogout}
                      className="dropdown-item logout"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Sign In
                </motion.div>
              </Link>
              <Link to="/register" className="nav-link primary">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Get Started
                </motion.div>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="mobile-menu-toggle"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mobile-menu"
          >
            <div className="mobile-menu-content">
              {user && (
                <div className="mobile-user-info">
                  <div className="mobile-user-avatar">
                    {user.profile?.avatar ? (
                      <img src={user.profile.avatar} alt={user.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.role === 'admin' ? (
                          <Shield size={24} />
                        ) : (
                          <User size={24} />
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="mobile-user-name">{user.name}</div>
                    <div className="mobile-user-email">{user.email}</div>
                    {getUserRoleBadge()}
                  </div>
                </div>
              )}

              {user && <div className="mobile-menu-divider"></div>}

              {[...navItems, ...userItems].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`mobile-nav-link ${location.pathname === item.path ? 'active' : ''} ${
                    user?.role === 'admin' && item.path.includes('/admin') ? 'admin-mobile-link' : ''
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              ))}

              {!user && (
                <>
                  <div className="mobile-menu-divider"></div>
                  <div className="mobile-auth-links">
                    <Link
                      to="/login"
                      className="mobile-nav-link"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User size={18} />
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="mobile-nav-link primary"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Plus size={18} />
                      Get Started
                    </Link>
                  </div>
                </>
              )}

              {user && (
                <>
                  <div className="mobile-menu-divider"></div>
                  <Link
                    to="/profile"
                    className="mobile-nav-link"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User size={18} />
                    Profile Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="mobile-nav-link logout"
                  >
                    <LogOut size={18} />
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;