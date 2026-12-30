import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Calendar,
  FolderKanban,
  Search,
  AlertCircle,
  LayoutList,
  Table2,
  Circle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { taskApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { PriorityBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/Skeleton';
import { formatShortDate, isTaskOverdue, PRIORITY_RANK, STATUS_RANK } from '../utils/helpers';

const STATUS_FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'Todo', label: 'To Do' },
  { key: 'In-progress', label: 'In Progress' },
  { key: 'Completed', label: 'Completed' },
];

export default function MyTasksPage() {
  const { hasOrg } = useAuth();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');
  const [viewMode, setViewMode] = useState('list');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const fetchMyTasks = useCallback(async () => {
    if (!hasOrg) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await taskApi.getMyTasks();
      setTasks(res.data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hasOrg]);

  useEffect(() => {
    fetchMyTasks();
  }, [fetchMyTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingTaskId(taskId);
    const prev = tasks;
    setTasks((curr) => curr.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await taskApi.updateStatus(taskId, newStatus);
      toast.success(`Task moved to ${newStatus === 'In-progress' ? 'In Progress' : newStatus}.`);
    } catch (err) {
      setTasks(prev);
      toast.error(err.message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const counts = useMemo(
    () => ({
      todo: tasks.filter((t) => t.status === 'Todo').length,
      inProgress: tasks.filter((t) => t.status === 'In-progress').length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
      overdue: tasks.filter((t) => isTaskOverdue(t)).length,
    }),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tasks.filter((t) => {
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.projectId?.projectName || '').toLowerCase().includes(q);
      return matchesStatus && matchesPriority && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'priority') {
        return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      }
      if (sortBy === 'status') {
        return (STATUS_RANK[b.status] || 0) - (STATUS_RANK[a.status] || 0);
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery, sortBy]);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            All tasks assigned to you across projects in your workspace.
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid-metrics-4" style={{ marginBottom: '1.25rem' }}>
        <div className="stat-card" style={{ padding: '1rem 1.25rem' }}>
          <div className="stat-card-header">
            <span className="stat-card-label">To Do</span>
            <Circle size={15} color="var(--text-muted)" aria-hidden="true" />
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.5rem' }}>{counts.todo}</div>
        </div>

        <div className="stat-card" style={{ padding: '1rem 1.25rem' }}>
          <div className="stat-card-header">
            <span className="stat-card-label">In Progress</span>
            <Clock size={15} color="var(--warning)" aria-hidden="true" />
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.5rem', color: 'var(--warning-text)' }}>
            {counts.inProgress}
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1rem 1.25rem' }}>
          <div className="stat-card-header">
            <span className="stat-card-label">Completed</span>
            <CheckCircle2 size={15} color="var(--success)" aria-hidden="true" />
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.5rem', color: 'var(--success-text)' }}>
            {counts.completed}
          </div>
        </div>

        <div className="stat-card" style={{ padding: '1rem 1.25rem', borderColor: counts.overdue > 0 ? 'var(--danger-border)' : undefined }}>
          <div className="stat-card-header">
            <span className="stat-card-label">Overdue</span>
            <AlertCircle size={15} color={counts.overdue > 0 ? 'var(--danger)' : 'var(--text-subtle)'} aria-hidden="true" />
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.5rem', color: counts.overdue > 0 ? 'var(--danger-text)' : 'var(--text-primary)' }}>
            {counts.overdue}
          </div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="segmented" role="group" aria-label="Filter tasks by status">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`segmented-item ${statusFilter === s.key ? 'segmented-item-active' : ''}`}
              onClick={() => setStatusFilter(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: 200 }}>
            <Search
              size={14}
              color="var(--text-subtle)"
              aria-hidden="true"
              style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="search"
              placeholder="Search tasks..."
              aria-label="Search my tasks"
              className="form-input"
              style={{ paddingLeft: '2rem', paddingTop: '0.4rem', paddingBottom: '0.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by priority"
            className="form-select"
            style={{ width: 'auto', paddingTop: '0.4rem', paddingBottom: '0.4rem' }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Sort tasks"
            className="form-select"
            style={{ width: 'auto', paddingTop: '0.4rem', paddingBottom: '0.4rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="dueDate">Sort: Due date</option>
            <option value="priority">Sort: Priority</option>
            <option value="status">Sort: Status</option>
            <option value="newest">Sort: Newest</option>
          </select>

          <div className="segmented" role="group" aria-label="Task view mode">
            <button
              type="button"
              className={`segmented-item ${viewMode === 'list' ? 'segmented-item-active' : ''}`}
              onClick={() => setViewMode('list')}
              aria-label="List view"
              title="List view"
            >
              <LayoutList size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`segmented-item ${viewMode === 'table' ? 'segmented-item-active' : ''}`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              title="Table view"
            >
              <Table2 size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState title="Could not load your tasks" message={error} onRetry={fetchMyTasks} />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={statusFilter !== 'All' || priorityFilter !== 'All' || searchQuery ? 'No matching tasks' : 'All caught up'}
          description={
            statusFilter !== 'All' || priorityFilter !== 'All' || searchQuery
              ? 'Try adjusting your filters or search query.'
              : 'You do not have any tasks assigned to you right now.'
          }
        />
      ) : viewMode === 'list' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredTasks.map((task) => {
            const overdue = isTaskOverdue(task);
            const borderColor = overdue
              ? 'var(--danger)'
              : task.status === 'Completed'
              ? 'var(--success)'
              : task.status === 'In-progress'
              ? 'var(--warning)'
              : 'var(--border-default)';

            return (
              <article
                key={task._id}
                className="card"
                style={{
                  padding: '1.125rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderLeft: `3px solid ${borderColor}`,
                }}
              >
                <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                    <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {task.name}
                    </h2>
                    <PriorityBadge priority={task.priority} />
                    {overdue && (
                      <span className="badge badge-danger">
                        <AlertCircle size={11} aria-hidden="true" /> Overdue
                      </span>
                    )}
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', lineHeight: 1.5, marginBottom: '0.55rem' }}>
                    {task.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    {task.projectId && (
                      <Link
                        to={`/projects/${task.projectId._id || task.projectId}`}
                        style={{
                          color: 'var(--primary)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          fontWeight: 500,
                        }}
                      >
                        <FolderKanban size={13} aria-hidden="true" />
                        {task.projectId?.projectName || 'Project'}
                      </Link>
                    )}

                    {task.dueDate && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          color: overdue ? 'var(--danger-text)' : 'var(--text-muted)',
                          fontWeight: overdue ? 600 : 400,
                        }}
                      >
                        <Calendar size={13} aria-hidden="true" />
                        Due {formatShortDate(task.dueDate)}
                      </span>
                    )}

                    <span>Assigned by {task.createdBy?.name || 'Lead'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                  <label htmlFor={`status-${task._id}`} className="sr-only">
                    Update status for {task.name}
                  </label>
                  <select
                    id={`status-${task._id}`}
                    className="form-select"
                    style={{ width: 'auto', padding: '0.4rem 0.75rem', fontSize: '0.8125rem' }}
                    value={task.status}
                    disabled={updatingTaskId === task._id}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  >
                    <option value="Todo">To Do</option>
                    <option value="In-progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Priority</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <tr key={task._id} style={overdue ? { backgroundColor: 'rgba(254, 242, 242, 0.55)' } : undefined}>
                    <td style={{ maxWidth: 280 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{task.name}</div>
                      <div className="truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {task.description}
                      </div>
                    </td>
                    <td>
                      {task.projectId ? (
                        <Link
                          to={`/projects/${task.projectId._id || task.projectId}`}
                          style={{ color: 'var(--primary)', fontWeight: 500, whiteSpace: 'nowrap' }}
                        >
                          {task.projectId?.projectName || 'Project'}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {task.dueDate ? (
                        <span style={{ color: overdue ? 'var(--danger-text)' : 'var(--text-secondary)', fontWeight: overdue ? 600 : 400 }}>
                          {formatShortDate(task.dueDate)}
                          {overdue ? ' · Overdue' : ''}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <select
                        aria-label={`Update status for ${task.name}`}
                        className="form-select"
                        style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                        value={task.status}
                        disabled={updatingTaskId === task._id}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      >
                        <option value="Todo">To Do</option>
                        <option value="In-progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
