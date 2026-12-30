import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/BrandLogo';

const HIGHLIGHTS = [
  {
    icon: FolderKanban,
    title: 'Clear project ownership',
    description: 'Attach functional teams to projects and track progress from kickoff to completion.',
  },
  {
    icon: Users,
    title: 'Structured collaboration',
    description: 'Keep every assignee, priority, and due date visible in Kanban and list views.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based security',
    description: 'HTTP-only cookie sessions with strict organization-scoped admin and member controls.',
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back to DevCollab.');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      {/* Left Brand Panel (Desktop) */}
      <aside className="auth-brand-panel" aria-label="About DevCollab">
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative' }}>
          <Link to="/" aria-label="DevCollab Home">
            <BrandLogo size={34} showWordmark showTagline={false} tone="light" />
          </Link>
        </div>

        <div style={{ position: 'relative', maxWidth: 440, margin: 'auto 0' }}>
          <h2
            style={{
              fontSize: '2rem',
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
              marginBottom: '1rem',
            }}
          >
            Collaborate better.
            <br />
            <span style={{ color: '#A5B4FC' }}>Deliver together.</span>
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '2.25rem' }}>
            Sign in to coordinate teams, monitor active projects, and move critical tasks forward from a single focused workspace.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <div key={title} style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(79, 70, 229, 0.2)',
                    border: '1px solid rgba(165, 180, 252, 0.25)',
                    color: '#A5B4FC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} aria-hidden="true" />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F1F5F9' }}>{title}</div>
                  <div style={{ fontSize: '0.8125rem', color: '#94A3B8', lineHeight: 1.5, marginTop: '0.15rem' }}>
                    {description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#64748B' }}>
          <CheckCircle2 size={14} color="#4ADE80" aria-hidden="true" />
          <span>Protected by encrypted cookie-based authentication</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="auth-form-panel">
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <div className="auth-mobile-brand">
            <Link to="/">
              <BrandLogo size={34} showWordmark showTagline />
            </Link>
          </div>

          <div style={{ marginBottom: '1.75rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
              Sign in to DevCollab
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.35rem' }}>
              Enter your workspace credentials to continue.
            </p>
          </div>

          <div className="card card-padded" style={{ boxShadow: 'var(--shadow-sm)' }}>
            {error && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: '1.25rem' }}>
                <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  autoFocus
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    className="form-input"
                    style={{ paddingRight: '2.5rem' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '0.5rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.25rem',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '0.65rem 1rem' }}
              >
                {loading ? (
                  'Signing in...'
                ) : (
                  <>
                    <LogIn size={16} aria-hidden="true" />
                    <span>Sign in</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            New to DevCollab?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
