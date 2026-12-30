import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  ChevronRight,
  ChevronDown,
  User,
  Building2,
  LogOut,
  Plus,
  CheckSquare,
} from 'lucide-react';
import Sidebar from './Sidebar';
import Avatar from './Avatar';
import DropdownMenu from './DropdownMenu';
import { useAuth } from '../context/AuthContext';

const STORAGE_KEY = 'devcollab_sidebar_collapsed';

function getRouteMeta(pathname) {
  if (pathname === '/dashboard') {
    return { title: 'Dashboard', crumbs: [{ label: 'Dashboard' }] };
  }
  if (pathname === '/projects') {
    return { title: 'Projects', crumbs: [{ label: 'Workspace', to: '/dashboard' }, { label: 'Projects' }] };
  }
  if (pathname.startsWith('/projects/')) {
    return {
      title: 'Project Details',
      crumbs: [
        { label: 'Workspace', to: '/dashboard' },
        { label: 'Projects', to: '/projects' },
        { label: 'Overview' },
      ],
    };
  }
  if (pathname === '/teams') {
    return { title: 'Teams', crumbs: [{ label: 'Workspace', to: '/dashboard' }, { label: 'Teams' }] };
  }
  if (pathname.startsWith('/teams/')) {
    return {
      title: 'Team Roster',
      crumbs: [
        { label: 'Workspace', to: '/dashboard' },
        { label: 'Teams', to: '/teams' },
        { label: 'Roster' },
      ],
    };
  }
  if (pathname === '/tasks') {
    return { title: 'My Tasks', crumbs: [{ label: 'Workspace', to: '/dashboard' }, { label: 'My Tasks' }] };
  }
  if (pathname === '/organization') {
    return { title: 'Organization', crumbs: [{ label: 'Settings' }, { label: 'Organization' }] };
  }
  if (pathname === '/profile') {
    return { title: 'Profile', crumbs: [{ label: 'Settings' }, { label: 'Profile' }] };
  }
  return { title: 'DevCollab', crumbs: [{ label: 'DevCollab' }] };
}

export default function Layout({ children }) {
  const { user, isAdmin, hasOrg, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const meta = useMemo(() => getRouteMeta(location.pathname), [location.pathname]);

  const showQuickProjectBtn =
    hasOrg && isAdmin && (location.pathname === '/dashboard' || location.pathname === '/teams');

  const showQuickTasksBtn =
    hasOrg && !isAdmin && location.pathname === '/dashboard';

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleCollapse}
      />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-ghost btn-icon-sm mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="breadcrumb">
              {meta.crumbs.map((crumb, idx) => {
                const isLast = idx === meta.crumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight size={14} color="var(--text-subtle)" aria-hidden="true" style={{ flexShrink: 0 }} />
                    )}
                    {isLast || !crumb.to ? (
                      <span className={isLast ? 'breadcrumb-current' : ''} style={!isLast ? { color: 'var(--text-muted)' } : undefined}>
                        {crumb.label}
                      </span>
                    ) : (
                      <Link to={crumb.to} className="breadcrumb-link">
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="topbar-right">
            {showQuickProjectBtn && (
              <Link to="/projects" className="btn btn-primary btn-sm">
                <Plus size={15} aria-hidden="true" />
                <span className="topbar-action-label">Projects</span>
              </Link>
            )}

            {showQuickTasksBtn && (
              <Link to="/tasks" className="btn btn-secondary btn-sm">
                <CheckSquare size={15} aria-hidden="true" />
                <span className="topbar-action-label">My Tasks</span>
              </Link>
            )}

            <DropdownMenu
              label="Account menu"
              trigger={
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.25rem 0.4rem 0.25rem 0.25rem',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    transition: 'border-color 150ms ease, background-color 150ms ease',
                  }}
                >
                  <Avatar name={user?.name || ''} src={user?.profilePicture} size={28} />
                  <ChevronDown size={14} color="var(--text-muted)" aria-hidden="true" />
                </div>
              }
            >
              <div style={{ padding: '0.5rem 0.625rem' }}>
                <div className="truncate" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {user?.name}
                </div>
                <div className="truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {user?.email}
                </div>
              </div>
              <div className="dropdown-divider" />
              <Link to="/profile" role="menuitem" className="dropdown-item">
                <User size={15} aria-hidden="true" />
                <span>Profile Settings</span>
              </Link>
              <Link to="/organization" role="menuitem" className="dropdown-item">
                <Building2 size={15} aria-hidden="true" />
                <span>Organization</span>
              </Link>
              <div className="dropdown-divider" />
              <button
                type="button"
                role="menuitem"
                className="dropdown-item dropdown-item-danger"
                onClick={handleLogout}
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </DropdownMenu>
          </div>
        </header>

        <main className="content-container" key={location.pathname}>
          {children}
        </main>
      </div>
    </div>
  );
}
