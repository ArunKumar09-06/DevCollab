import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Building2,
  CheckSquare,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/BrandLogo';

const STEPS = [
  {
    icon: Building2,
    title: 'Create or join an organization',
    description: 'Launch a fresh workspace as an admin or join your existing team with an invite code.',
  },
  {
    icon: Layers,
    title: 'Organize teams & projects',
    description: 'Form focused squads and link them directly to the projects they deliver.',
  },
  {
    icon: CheckSquare,
    title: 'Track tasks with clarity',
    description: 'Assign work to team members, set priorities and due dates, and update status in real time.',
  },
];

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const { register, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const errors = {};
    const trimmedName = name.trim();
    if (trimmedName.length < 3 || trimmedName.length > 30) {
      errors.name = 'Full name must be between 3 and 30 characters.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      toast.success('Account created! Signing you in...');
      await login(email.trim().toLowerCase(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      {/* Left Brand Panel (Desktop) */}
      <aside className="auth-brand-panel" aria-label="Getting started with DevCollab">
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
            Set up your workspace
            <br />
            <span style={{ color: '#A5B4FC' }}>in minutes.</span>
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '2.25rem' }}>
            DevCollab keeps teams aligned around projects, clear ownership, and reliable delivery milestones.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {STEPS.map(({ icon: Icon, title, description }) => (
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
          <span>Collaborate better. Deliver together.</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="auth-form-panel">
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div className="auth-mobile-brand">
            <Link to="/">
              <BrandLogo size={34} showWordmark showTagline />
            </Link>
          </div>

          <div style={{ marginBottom: '1.75rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
              Create your account
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.35rem' }}>
              Get started with DevCollab to manage projects and teams.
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
                <label className="form-label" htmlFor="reg-name">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder="Alex Morgan"
                  className={`form-input ${fieldErrors.name ? 'form-input-error' : ''}`}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  autoComplete="name"
                  autoFocus
                />
                {fieldErrors.name ? (
                  <span className="form-error">{fieldErrors.name}</span>
                ) : (
                  <span className="form-hint">3–30 characters</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  className={`form-input ${fieldErrors.email ? 'form-input-error' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  autoComplete="email"
                />
                {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="reg-password">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="At least 6 characters"
                    className={`form-input ${fieldErrors.password ? 'form-input-error' : ''}`}
                    style={{ paddingRight: '2.5rem' }}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    autoComplete="new-password"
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
                {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '0.65rem 1rem' }}
              >
                {loading ? (
                  'Creating account...'
                ) : (
                  <>
                    <UserPlus size={16} aria-hidden="true" />
                    <span>Create account</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
