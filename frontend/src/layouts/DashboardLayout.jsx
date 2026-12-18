import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PlusCircle,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const PAGE_TITLES = [
  { prefix: '/dashboard', title: 'Dashboard' },
  { prefix: '/applications/new', title: 'Add Application' },
  { prefix: '/applications', title: 'Applications' },
  { prefix: '/profile', title: 'Account Settings' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { showInfo } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const matched = PAGE_TITLES.find((item) => location.pathname.startsWith(item.prefix));
  const currentTitle = matched ? matched.title : 'ApplyTrack';

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AT';

  const handleLogout = () => {
    logout();
    showInfo('You have been logged out.');
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeSidebar} aria-hidden="true" />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand">
            <span className="brand-icon">
              <Briefcase size={18} />
            </span>
            <div className="brand-text">
              <span className="brand-title">ApplyTrack</span>
              <span className="brand-subtitle">Career Pipeline</span>
            </div>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ marginLeft: 'auto' }}
              onClick={closeSidebar}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav" aria-label="Main navigation">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/applications"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <ListChecks size={18} />
              <span>Applications</span>
            </NavLink>

            <NavLink
              to="/applications/new"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <PlusCircle size={18} />
              <span>Add Application</span>
            </NavLink>

            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <UserCircle size={18} />
              <span>Account Settings</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <h2 className="topbar-title">{currentTitle}</h2>
          </div>

          <div className="topbar-right">
            <Link to="/applications/new" className="btn btn-primary btn-sm">
              <PlusCircle size={16} />
              <span className="topbar-add-label">Add Application</span>
            </Link>
            <Link to="/profile" className="user-pill" title="Account Settings">
              <span className="user-avatar">{initials}</span>
              <span>{user?.name || 'Student'}</span>
            </Link>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
