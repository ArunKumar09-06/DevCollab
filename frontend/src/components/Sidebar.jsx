import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  CheckSquare,
  Building2,
  User,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import BrandLogo from './BrandLogo';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
];

const WORKSPACE_NAV = [
  { to: '/organization', label: 'Organization', icon: Building2 },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const org = user?.organizationId;
  const orgName = typeof org === 'object' && org !== null ? org.orgName : null;

  return (
    <>
      {isOpen && (
        <div
          className="mobile-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${isOpen ? 'sidebar-open' : ''}`}
      >
        {/* Brand Header */}
        <div className="sidebar-header">
          <Link
            to="/dashboard"
            onClick={onClose}
            style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}
            title="DevCollab Dashboard"
          >
            <BrandLogo size={28} showWordmark={!collapsed} />
          </Link>

          <button
            type="button"
            className="btn btn-ghost btn-icon-sm sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{ color: 'var(--text-muted)' }}
          >
            {collapsed ? (
              <PanelLeftOpen size={17} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={17} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-icon-sm mobile-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Organization Context Card */}
        <div style={{ padding: collapsed ? '0.75rem 0.75rem 0.25rem' : '0.875rem 0.75rem 0.25rem' }}>
          <Link
            to="/organization"
            onClick={onClose}
            className="sidebar-org-card"
            title={orgName || 'Set up organization'}
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 'var(--radius-sm)',
                background: orgName ? 'var(--primary-soft)' : 'var(--bg-surface-subtle)',
                color: orgName ? 'var(--primary)' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Building2 size={14} aria-hidden="true" />
            </div>
            {!collapsed && (
              <>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    className="truncate"
                    style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}
                  >
                    {orgName || 'No Workspace'}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                    {orgName ? (isAdmin ? 'Admin workspace' : 'Member workspace') : 'Create or join'}
                  </div>
                </div>
                {isAdmin && orgName && (
                  <ShieldCheck size={14} color="var(--primary)" aria-label="Administrator" style={{ flexShrink: 0 }} />
                )}
              </>
            )}
          </Link>
        </div>

        {/* Navigation Sections */}
        <nav className="sidebar-nav">
          {!collapsed && <div className="sidebar-section-label">Workspace</div>}
          {PRIMARY_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              title={collapsed ? label : undefined}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}

          {!collapsed ? (
            <div className="sidebar-section-label" style={{ marginTop: '0.875rem' }}>
              Settings
            </div>
          ) : (
            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0.625rem 0.25rem' }} />
          )}

          {WORKSPACE_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              title={collapsed ? label : undefined}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User Footer */}
        <div className="sidebar-footer">
          <Link
            to="/profile"
            onClick={onClose}
            title={collapsed ? `${user?.name} (${user?.role})` : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: '0.625rem',
              padding: '0.5rem',
              borderRadius: 'var(--radius-md)',
              transition: 'background-color 150ms ease',
              marginBottom: '0.25rem',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-subtle)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Avatar name={user?.name || ''} src={user?.profilePicture} size={32} />
            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  className="truncate"
                  style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}
                >
                  {user?.name}
                </div>
                <div
                  className="truncate"
                  style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}
                >
                  {user?.role}
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
            title={collapsed ? 'Sign out' : undefined}
            aria-label="Sign out"
            style={{
              width: '100%',
              justifyContent: collapsed ? 'center' : 'flex-start',
              color: 'var(--text-secondary)',
              padding: collapsed ? '0.5rem' : '0.45rem 0.625rem',
            }}
          >
            <LogOut size={15} aria-hidden="true" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
