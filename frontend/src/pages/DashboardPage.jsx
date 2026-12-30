import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Users,
  CheckSquare,
  CheckCircle2,
  Building2,
  Plus,
  ArrowRight,
  Calendar,
  AlertCircle,
  Clock,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectApi, teamApi, taskApi } from '../api';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { DashboardSkeleton } from '../components/Skeleton';
import ProgressBar from '../components/ProgressBar';
import { ProjectStatusBadge, TaskStatusBadge, PriorityBadge } from '../components/StatusBadge';
import { formatShortDate, formatRelativeTime, isTaskOverdue } from '../utils/helpers';

function TaskDistributionChart({ todo, inProgress, completed }) {
  const total = todo + inProgress + completed;
  const radius = 56;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: 'Completed', count: completed, color: '#16A34A' },
    { label: 'In Progress', count: inProgress, color: '#D97706' },
    { label: 'To Do', count: todo, color: '#94A3B8' },
  ];

  let cumulativeOffset = 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
      <div style={{ position: 'relative', width: 156, height: 156 }}>
        <svg viewBox="0 0 156 156" width="156" height="156" role="img" aria-label={`Task distribution: ${completed} completed, ${inProgress} in progress, ${todo} to do`}>
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.count === 0) return null;
              const segLen = (seg.count / total) * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += segLen;
              return (
                <circle
                  key={seg.label}
                  cx="78"
                  cy="78"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${segLen} ${circumference - segLen}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 78 78)"
                  style={{ transition: 'stroke-dasharray 300ms ease, stroke-dashoffset 300ms ease' }}
                />
              );
            })}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>
            {total > 0 ? `${completionRate}%` : '0'}
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '0.2rem' }}>
            {total > 0 ? 'Done' : 'No tasks'}
          </span>
        </div>
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
          return (
            <div
              key={seg.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.8125rem',
                padding: '0.45rem 0.625rem',
                background: 'var(--bg-app)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  aria-hidden="true"
                  style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: seg.color, flexShrink: 0 }}
                />
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{seg.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{seg.count}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', width: 34, textAlign: 'right' }}>
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isAdmin, hasOrg } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [projectTasksMap, setProjectTasksMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartScope, setChartScope] = useState('org');

  const loadDashboardData = useCallback(async () => {
    if (!hasOrg) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [projRes, teamRes, taskRes] = await Promise.allSettled([
        projectApi.getAll(),
        teamApi.getAll(),
        taskApi.getMyTasks(),
      ]);

      const loadedProjects = projRes.status === 'fulfilled' ? projRes.value.data.data || [] : [];
      const loadedTeams = teamRes.status === 'fulfilled' ? teamRes.value.data.data || [] : [];
      const loadedMyTasks = taskRes.status === 'fulfilled' ? taskRes.value.data.data || [] : [];

      if (projRes.status === 'rejected' && teamRes.status === 'rejected' && taskRes.status === 'rejected') {
        setError('Could not load workspace data. Please check your connection and try again.');
        return;
      }

      setProjects(loadedProjects);
      setTeams(loadedTeams);
      setMyTasks(loadedMyTasks);

      // Fetch real tasks per project to compute accurate project progress & org task distribution
      if (loadedProjects.length > 0) {
        const taskResults = await Promise.allSettled(
          loadedProjects.map((p) => taskApi.getByProject(p._id))
        );
        const map = {};
        loadedProjects.forEach((p, idx) => {
          const result = taskResults[idx];
          map[p._id] = result.status === 'fulfilled' ? result.value.data.data || [] : [];
        });
        setProjectTasksMap(map);
      } else {
        setProjectTasksMap({});
      }
    } finally {
      setLoading(false);
    }
  }, [hasOrg]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const allOrgTasks = useMemo(() => {
    const list = [];
    projects.forEach((project) => {
      const tasks = projectTasksMap[project._id] || [];
      tasks.forEach((task) => {
        list.push({ ...task, _projectName: project.projectName, _projectId: project._id });
      });
    });
    return list;
  }, [projects, projectTasksMap]);

  const activeProjects = useMemo(() => projects.filter((p) => p.status === 'Active'), [projects]);
  const completedProjects = useMemo(() => projects.filter((p) => p.status === 'Completed'), [projects]);

  const myCompletedTasks = useMemo(() => myTasks.filter((t) => t.status === 'Completed'), [myTasks]);
  const myPendingTasks = useMemo(() => myTasks.filter((t) => t.status !== 'Completed'), [myTasks]);
  const myOverdueCount = useMemo(() => myTasks.filter((t) => isTaskOverdue(t)).length, [myTasks]);

  const chartTasks = chartScope === 'org' ? allOrgTasks : myTasks;
  const chartCounts = useMemo(
    () => ({
      todo: chartTasks.filter((t) => t.status === 'Todo').length,
      inProgress: chartTasks.filter((t) => t.status === 'In-progress').length,
      completed: chartTasks.filter((t) => t.status === 'Completed').length,
    }),
    [chartTasks]
  );

  const orgCompletedTasks = useMemo(() => allOrgTasks.filter((t) => t.status === 'Completed').length, [allOrgTasks]);
  const orgPendingTasks = allOrgTasks.length - orgCompletedTasks;

  const upcomingDeadlines = useMemo(() => {
    const source = allOrgTasks.length > 0 ? allOrgTasks : myTasks;
    return source
      .filter((t) => t.dueDate && t.status !== 'Completed')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [allOrgTasks, myTasks]);

  const recentActivity = useMemo(() => {
    const items = [];
    projects.forEach((p) => {
      items.push({
        id: `proj-${p._id}`,
        type: 'project',
        title: p.projectName,
        meta: `${p.status} project · ${p.createdBy?.name || 'Admin'}`,
        timestamp: p.updatedAt || p.createdAt,
        to: `/projects/${p._id}`,
        status: p.status,
      });
    });
    allOrgTasks.forEach((t) => {
      items.push({
        id: `task-${t._id}`,
        type: 'task',
        title: t.name,
        meta: `${t._projectName || 'Project'} · Assigned to ${t.assignedTo?.name || 'member'}`,
        timestamp: t.updatedAt || t.createdAt,
        to: `/projects/${t._projectId}`,
        status: t.status,
      });
    });
    return items
      .filter((item) => item.timestamp)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 6);
  }, [projects, allOrgTasks]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!hasOrg) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Welcome to DevCollab, {user?.name}</h1>
            <p className="page-subtitle">
              Collaborate better. Deliver together. Start by creating or joining an organization workspace.
            </p>
          </div>
        </div>

        <EmptyState
          icon={Building2}
          title="Set up your organization workspace"
          description="Every project, team, and task in DevCollab belongs to an organization. Create a new workspace as an admin or join an existing team with an invite code."
          action={
            <Link to="/organization" className="btn btn-primary">
              <Plus size={16} aria-hidden="true" /> Create or join organization
            </Link>
          }
        />
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Dashboard unavailable" message={error} onRetry={loadDashboardData} />;
  }

  const orgName = typeof user?.organizationId === 'object' ? user?.organizationId?.orgName : 'Workspace';

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Workspace overview for <strong style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{orgName}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          <Link to="/tasks" className="btn btn-secondary btn-sm">
            <CheckSquare size={15} aria-hidden="true" /> My Tasks
          </Link>
          {isAdmin && (
            <Link to="/projects" className="btn btn-primary btn-sm">
              <Plus size={15} aria-hidden="true" /> Manage Projects
            </Link>
          )}
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid-metrics-4" style={{ marginBottom: '1.25rem' }}>
        <Link to="/projects" className="stat-card card-hoverable" aria-label="Total projects">
          <div className="stat-card-header">
            <span className="stat-card-label">Total Projects</span>
            <div className="stat-card-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <FolderKanban size={17} aria-hidden="true" />
            </div>
          </div>
          <div className="stat-card-value">{projects.length}</div>
          <div className="stat-card-meta">
            {activeProjects.length} active · {completedProjects.length} completed
          </div>
        </Link>

        <Link to="/teams" className="stat-card card-hoverable" aria-label="Total teams">
          <div className="stat-card-header">
            <span className="stat-card-label">Teams</span>
            <div className="stat-card-icon" style={{ background: 'var(--info-bg)', color: 'var(--info)' }}>
              <Users size={17} aria-hidden="true" />
            </div>
          </div>
          <div className="stat-card-value">{teams.length}</div>
          <div className="stat-card-meta">Configured across workspace</div>
        </Link>

        <Link to="/tasks" className="stat-card card-hoverable" aria-label="Assigned tasks">
          <div className="stat-card-header">
            <span className="stat-card-label">Assigned to Me</span>
            <div className="stat-card-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <CheckSquare size={17} aria-hidden="true" />
            </div>
          </div>
          <div className="stat-card-value">{myTasks.length}</div>
          <div className="stat-card-meta">
            {myPendingTasks.length} pending · {myCompletedTasks.length} done
            {myOverdueCount > 0 ? ` · ${myOverdueCount} overdue` : ''}
          </div>
        </Link>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-card-label">Completed Tasks</span>
            <div className="stat-card-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
              <CheckCircle2 size={17} aria-hidden="true" />
            </div>
          </div>
          <div className="stat-card-value">{orgCompletedTasks}</div>
          <div className="stat-card-meta">
            {allOrgTasks.length > 0
              ? `${orgPendingTasks} pending of ${allOrgTasks.length} total`
              : 'No workspace tasks yet'}
          </div>
        </div>
      </div>

      {/* Main Analytics Grid: Project Progress & Task Distribution */}
      <div className="grid-dashboard-main" style={{ marginBottom: '1.25rem' }}>
        {/* Project Progress */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.125rem', gap: '0.75rem' }}>
            <div>
              <h2 className="section-title">Project Progress</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Calculated from completed tasks in each project
              </p>
            </div>
            <Link to="/projects" className="btn btn-ghost btn-sm">
              View all <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <EmptyState
              compact
              icon={FolderKanban}
              title="No projects yet"
              description={isAdmin ? 'Create your first project to start tracking progress.' : 'Projects created by your admin will appear here.'}
              action={
                isAdmin ? (
                  <Link to="/projects" className="btn btn-primary btn-sm">
                    <Plus size={14} aria-hidden="true" /> Create project
                  </Link>
                ) : null
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {projects.slice(0, 5).map((project) => {
                const pTasks = projectTasksMap[project._id] || [];
                const done = pTasks.filter((t) => t.status === 'Completed').length;
                const progress = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : project.status === 'Completed' ? 100 : 0;

                return (
                  <div
                    key={project._id}
                    onClick={() => navigate(`/projects/${project._id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/projects/${project._id}`);
                      }
                    }}
                    style={{
                      padding: '0.875rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-app)',
                      cursor: 'pointer',
                      transition: 'border-color 150ms ease, background-color 150ms ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border-default)';
                      e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border-subtle)';
                      e.currentTarget.style.backgroundColor = 'var(--bg-app)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.6rem' }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="truncate" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {project.projectName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                          {pTasks.length === 0
                            ? 'No tasks added yet'
                            : `${done} of ${pTasks.length} task${pTasks.length === 1 ? '' : 's'} completed`}
                        </div>
                      </div>
                      <ProjectStatusBadge status={project.status} />
                    </div>
                    <ProgressBar value={progress} height={6} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Task Distribution Chart */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.125rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div>
              <h2 className="section-title">Task Distribution</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                {chartTasks.length} total task{chartTasks.length === 1 ? '' : 's'}
              </p>
            </div>
            <div className="segmented" role="group" aria-label="Task distribution scope">
              <button
                type="button"
                className={`segmented-item ${chartScope === 'org' ? 'segmented-item-active' : ''}`}
                onClick={() => setChartScope('org')}
              >
                Workspace
              </button>
              <button
                type="button"
                className={`segmented-item ${chartScope === 'mine' ? 'segmented-item-active' : ''}`}
                onClick={() => setChartScope('mine')}
              >
                Mine
              </button>
            </div>
          </div>

          <div style={{ margin: 'auto 0' }}>
            <TaskDistributionChart
              todo={chartCounts.todo}
              inProgress={chartCounts.inProgress}
              completed={chartCounts.completed}
            />
          </div>
        </section>
      </div>

      {/* Secondary Row: Upcoming Deadlines & Recent Activity */}
      <div className="grid-dashboard-secondary">
        {/* Upcoming Deadlines */}
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={16} color="var(--primary)" aria-hidden="true" />
              <h2 className="section-title">Upcoming Deadlines</h2>
            </div>
            <Link to="/tasks" className="btn btn-ghost btn-sm">
              My queue <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No pending tasks with due dates.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {upcomingDeadlines.map((task) => {
                const overdue = isTaskOverdue(task);
                const projId = task._projectId || task.projectId?._id || task.projectId;
                const projName = task._projectName || task.projectId?.projectName || 'Project';

                return (
                  <div
                    key={task._id}
                    onClick={() => projId && navigate(`/projects/${projId}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.7rem 0.875rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${overdue ? 'var(--danger-border)' : 'var(--border-subtle)'}`,
                      background: overdue ? 'var(--danger-bg)' : 'var(--bg-app)',
                      cursor: projId ? 'pointer' : 'default',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="truncate" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {task.name}
                      </div>
                      <div className="truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                        {projName}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                      <PriorityBadge priority={task.priority} />
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          color: overdue ? 'var(--danger-text)' : 'var(--text-secondary)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {overdue ? <AlertCircle size={13} aria-hidden="true" /> : <Clock size={13} aria-hidden="true" />}
                        {formatShortDate(task.dueDate)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Activity (derived from real record timestamps) */}
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={16} color="var(--primary)" aria-hidden="true" />
              <h2 className="section-title">Recent Activity</h2>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Latest updates</span>
          </div>

          {recentActivity.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Activity will appear here as projects and tasks are updated.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recentActivity.map((item, idx) => (
                <Link
                  key={item.id}
                  to={item.to}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.675rem 0.25rem',
                    borderBottom: idx === recentActivity.length - 1 ? 'none' : '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 'var(--radius-sm)',
                        background: item.type === 'project' ? 'var(--primary-soft)' : 'var(--bg-surface-subtle)',
                        color: item.type === 'project' ? 'var(--primary)' : 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      {item.type === 'project' ? (
                        <FolderKanban size={14} aria-hidden="true" />
                      ) : (
                        <CheckSquare size={14} aria-hidden="true" />
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="truncate" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {item.title}
                      </div>
                      <div className="truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                        {item.meta}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem', flexShrink: 0 }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', whiteSpace: 'nowrap' }}>
                      {formatRelativeTime(item.timestamp)}
                    </span>
                    {item.type === 'task' ? (
                      <TaskStatusBadge status={item.status} />
                    ) : (
                      <ProjectStatusBadge status={item.status} />
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
