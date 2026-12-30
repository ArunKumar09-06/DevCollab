import React from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Users,
  CheckSquare,
  ShieldCheck,
  ArrowRight,
  Building2,
  GitBranch,
  Circle,
  Clock,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BrandLogo from '../components/BrandLogo';

const FEATURES = [
  {
    icon: Building2,
    title: 'Organization workspaces',
    description:
      'Create an organization or join with an invite code. Keep members, teams, projects, and tasks strictly isolated per workspace.',
  },
  {
    icon: FolderKanban,
    title: 'Project tracking',
    description:
      'Define project scope, monitor active vs. completed status, attach responsible teams, and track completion progress in real time.',
  },
  {
    icon: Users,
    title: 'Team rosters & coupling',
    description:
      'Group organization members into dedicated teams and attach teams directly to projects so ownership stays unambiguous.',
  },
  {
    icon: CheckSquare,
    title: 'Kanban & task queues',
    description:
      'Manage tasks across To Do, In Progress, and Completed columns or switch to structured tables with priority and due-date filters.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access control',
    description:
      'Admins manage organization settings, leave approvals, projects, and team rosters while members stay focused on execution.',
  },
  {
    icon: Lock,
    title: 'Secure cookie authentication',
    description:
      'Built on HTTP-only JWT cookies and bcrypt password hashing so session credentials stay protected from client-side scripts.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Establish your organization',
    description: 'Start a new workspace or join an existing organization using an 8-character invite code.',
  },
  {
    step: '02',
    title: 'Assemble teams & attach to projects',
    description: 'Create functional squads, add organization members, and link teams to the projects they own.',
  },
  {
    step: '03',
    title: 'Assign & ship tasks together',
    description: 'Break projects into prioritized tasks, assign to attached team members, and move items through completion.',
  },
];

export default function LandingPage() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-app)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1 }}>
        {/* ── Hero ──────────────────────────────────────────────── */}
        <section
          id="hero"
          style={{
            padding: '7.5rem 1.5rem 4.5rem',
            maxWidth: '1200px',
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.325rem 0.875rem',
              backgroundColor: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)',
              borderRadius: 'var(--radius-full)',
              color: 'var(--primary)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              marginBottom: '1.5rem',
            }}
          >
            <span>Collaborate better. Deliver together.</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.25rem, 5vw, 3.6rem)',
              lineHeight: 1.12,
              fontWeight: 800,
              letterSpacing: '-0.035em',
              maxWidth: '820px',
              margin: '0 auto 1.25rem',
              color: 'var(--text-primary)',
            }}
          >
            Project management built for{' '}
            <span style={{ color: 'var(--primary)' }}>focused teams.</span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(1rem, 1.8vw, 1.125rem)',
              color: 'var(--text-secondary)',
              maxWidth: '610px',
              margin: '0 auto 2.25rem',
              lineHeight: 1.65,
            }}
          >
            DevCollab unifies organizations, teams, projects, and tasks in a clean workspace designed for real-world accountability and fast delivery.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              <span>Start free workspace</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Sign in
            </Link>
          </div>

          {/* Structural Workspace Preview (illustrative layout, no fake KPI numbers) */}
          <div
            aria-label="Illustrative preview of the DevCollab workspace interface"
            style={{
              marginTop: '3.75rem',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
              textAlign: 'left',
            }}
          >
            {/* Window Bar */}
            <div
              style={{
                height: '40px',
                backgroundColor: 'var(--bg-app)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#CBD5E1' }} />
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#CBD5E1' }} />
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#CBD5E1' }} />
              </div>
              <span className="text-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Workspace · Project Board
              </span>
              <span style={{ width: 38 }} />
            </div>

            {/* Preview Body */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(160px, 200px) minmax(0, 1fr)' }} className="preview-shell">
              {/* Mini Sidebar */}
              <div
                className="preview-sidebar"
                style={{
                  borderRight: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  padding: '1rem 0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                <div style={{ padding: '0 0.5rem 0.75rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '0.35rem' }}>
                  <BrandLogo size={22} showWordmark />
                </div>
                {[
                  { label: 'Dashboard', active: false },
                  { label: 'Projects', active: true },
                  { label: 'Teams', active: false },
                  { label: 'My Tasks', active: false },
                  { label: 'Organization', active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      padding: '0.425rem 0.625rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.78rem',
                      fontWeight: item.active ? 600 : 500,
                      background: item.active ? 'var(--primary-soft)' : 'transparent',
                      color: item.active ? 'var(--primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.label}
                  </div>
                ))}
              </div>

              {/* Mini Kanban Illustration */}
              <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg-app)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Example Project Board
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Structured columns synced with your backend task statuses
                    </div>
                  </div>
                  <span className="badge badge-primary">Illustrative Preview</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                  {[
                    {
                      title: 'To Do',
                      icon: Circle,
                      color: 'var(--text-muted)',
                      cards: [
                        { name: 'Define API contracts', tag: 'High', tagClass: 'badge-danger' },
                        { name: 'Draft onboarding copy', tag: 'Low', tagClass: 'badge-info' },
                      ],
                    },
                    {
                      title: 'In Progress',
                      icon: Clock,
                      color: 'var(--warning)',
                      cards: [
                        { name: 'Build team roster UI', tag: 'Medium', tagClass: 'badge-warning' },
                        { name: 'Role access checks', tag: 'High', tagClass: 'badge-danger' },
                      ],
                    },
                    {
                      title: 'Completed',
                      icon: CheckCircle2,
                      color: 'var(--success)',
                      cards: [
                        { name: 'Configure auth cookies', tag: 'Medium', tagClass: 'badge-success' },
                      ],
                    },
                  ].map((col) => {
                    const Icon = col.icon;
                    return (
                      <div
                        key={col.title}
                        style={{
                          background: 'var(--bg-surface-subtle)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-md)',
                          padding: '0.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          <Icon size={13} color={col.color} aria-hidden="true" />
                          <span>{col.title}</span>
                        </div>
                        {col.cards.map((card) => (
                          <div
                            key={card.name}
                            style={{
                              background: 'var(--bg-surface)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '0.625rem',
                              boxShadow: 'var(--shadow-xs)',
                            }}
                          >
                            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                              {card.name}
                            </div>
                            <span className={`badge ${card.tagClass}`} style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>
                              {card.tag}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Features ──────────────────────────────────────────── */}
        <section
          id="features"
          style={{
            padding: '5rem 1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ maxWidth: '580px', marginBottom: '2.75rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
                Platform Capabilities
              </div>
              <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: '0.75rem' }}>
                Everything teams need to execute clearly
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Purpose-built primitives for organizing workspaces, coordinating cross-functional squads, and shipping deliverables without clutter.
              </p>
            </div>

            <div className="grid-cards-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div key={title} className="card" style={{ padding: '1.5rem' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--primary-soft)',
                      border: '1px solid var(--primary-border)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1rem',
                    }}
                  >
                    <Icon size={19} aria-hidden="true" />
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.4rem' }}>{title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Workflow ──────────────────────────────────────────── */}
        <section
          id="workflow"
          style={{
            padding: '5rem 1.5rem',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: '580px', margin: '0 auto 3rem' }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
              How It Works
            </div>
            <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: '0.75rem' }}>
              From workspace setup to delivery in three steps
            </h2>
          </div>

          <div className="grid-cards-3">
            {WORKFLOW_STEPS.map(({ step, title, description }) => (
              <div key={step} className="card" style={{ padding: '1.5rem' }}>
                <div
                  className="text-mono"
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--primary)',
                    background: 'var(--primary-soft)',
                    border: '1px solid var(--primary-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.2rem 0.5rem',
                    display: 'inline-block',
                    marginBottom: '1rem',
                  }}
                >
                  Step {step}
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Architecture / Security ───────────────────────────── */}
        <section
          id="security"
          style={{
            padding: '5rem 1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div
            style={{
              maxWidth: '1200px',
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '3rem',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
                Built for Reliability
              </div>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', fontWeight: 700, letterSpacing: '-0.025em', marginBottom: '1rem' }}>
                Strict access rules enforced from database to UI
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
                Every API request validates authentication cookies, organization membership, and role permissions on the server—so teams can collaborate safely at scale.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => scrollTo('hero')}
              >
                Back to top
              </button>
            </div>

            <div className="card" style={{ padding: '1.75rem', background: 'var(--bg-app)' }}>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Organization-level isolation',
                    desc: 'Projects, teams, tasks, and member rosters are scoped strictly to each authenticated organization.',
                  },
                  {
                    icon: GitBranch,
                    title: 'Verified task assignments',
                    desc: 'Tasks can only be assigned to members belonging to teams actively attached to the target project.',
                  },
                  {
                    icon: Lock,
                    title: 'Session security by default',
                    desc: 'HTTP-only JWT cookies with credentialed requests prevent tokens from being exposed to browser scripts.',
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <li key={title} style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={16} aria-hidden="true" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{title}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '0.2rem', lineHeight: 1.5 }}>
                        {desc}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Bottom CTA ────────────────────────────────────────── */}
        <section style={{ padding: '4.5rem 1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
          <div
            className="card"
            style={{
              maxWidth: '960px',
              margin: '0 auto',
              padding: '3rem 2rem',
              textAlign: 'center',
              background: '#0F172A',
              borderColor: '#1E293B',
              color: '#FFFFFF',
            }}
          >
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.625rem' }}>
              Ready to streamline your team’s delivery?
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '0.95rem', maxWidth: '480px', margin: '0 auto 1.75rem', lineHeight: 1.6 }}>
              Create your DevCollab account and launch an organized workspace in under a minute.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                Get started <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="btn btn-lg"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderColor: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                }}
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <style>{`
        @media (max-width: 680px) {
          .preview-shell {
            grid-template-columns: 1fr !important;
          }
          .preview-sidebar {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
