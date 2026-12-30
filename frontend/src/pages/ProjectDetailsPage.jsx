import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Plus,
  Calendar,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  Circle,
  LayoutGrid,
  List,
  Search,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectApi, teamApi, taskApi } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import ProgressBar from '../components/ProgressBar';
import { TableSkeleton } from '../components/Skeleton';
import { ProjectStatusBadge, TaskStatusBadge, PriorityBadge } from '../components/StatusBadge';
import { formatShortDate, isTaskOverdue } from '../utils/helpers';

const KANBAN_COLUMNS = [
  { key: 'Todo', label: 'To Do', color: 'var(--text-muted)', icon: Circle },
  { key: 'In-progress', label: 'In Progress', color: 'var(--warning)', icon: Clock },
  { key: 'Completed', label: 'Completed', color: 'var(--success)', icon: CheckCircle2 },
];

export default function ProjectDetailsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [attachedTeams, setAttachedTeams] = useState([]);
  const [allTeams, setAllTeams] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [assignableMembers, setAssignableMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // UI view state
  const [activeTab, setActiveTab] = useState('tasks');
  const [taskViewMode, setTaskViewMode] = useState('kanban');
  const [taskSearch, setTaskSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Attach Team Modal
  const [attachModalOpen, setAttachModalOpen] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [attachLoading, setAttachLoading] = useState(false);

  // Create Task Modal
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    name: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: '',
  });
  const [createTaskLoading, setCreateTaskLoading] = useState(false);

  // Edit Task Modal (includes reassignment via taskApi.assign)
  const [editTask, setEditTask] = useState(null);
  const [editTaskForm, setEditTaskForm] = useState({
    name: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignedTo: '',
  });
  const [editTaskLoading, setEditTaskLoading] = useState(false);

  // Confirm dialogs
  const [deleteTaskId, setDeleteTaskId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [detachTeamId, setDetachTeamId] = useState(null);
  const [detachLoading, setDetachLoading] = useState(false);

  const loadProjectData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, tasksRes, teamsRes, allTeamsRes] = await Promise.allSettled([
        projectApi.getById(projectId),
        taskApi.getByProject(projectId),
        projectApi.getAttachedTeams(projectId),
        teamApi.getAll(),
      ]);

      if (projRes.status === 'fulfilled') {
        setProject(projRes.value.data.data);
      } else {
        setProject(null);
        setError(projRes.reason?.message || 'Project not found.');
      }

      if (tasksRes.status === 'fulfilled') setTasks(tasksRes.value.data.data || []);
      if (allTeamsRes.status === 'fulfilled') setAllTeams(allTeamsRes.value.data.data || []);

      if (teamsRes.status === 'fulfilled') {
        const teamsData = teamsRes.value.data.data || [];
        setAttachedTeams(teamsData);

        const memberResults = await Promise.allSettled(
          teamsData.map((tp) => teamApi.getMembers(tp.teamId?._id || tp.teamId))
        );
        const memberMap = new Map();
        memberResults.forEach((res) => {
          if (res.status === 'fulfilled') {
            (res.value.data.data || []).forEach((m) => {
              if (m.userId && !memberMap.has(m.userId._id)) {
                memberMap.set(m.userId._id, m.userId);
              }
            });
          }
        });
        setAssignableMembers(Array.from(memberMap.values()));
      }
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProjectData();
  }, [loadProjectData]);

  const handleAttachTeam = async (e) => {
    e.preventDefault();
    if (!selectedTeamId) return;

    setAttachLoading(true);
    try {
      await projectApi.attachTeam(projectId, selectedTeamId);
      toast.success('Team attached to project.');
      setAttachModalOpen(false);
      setSelectedTeamId('');
      loadProjectData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAttachLoading(false);
    }
  };

  const handleDetachTeam = async () => {
    if (!detachTeamId) return;
    setDetachLoading(true);
    try {
      await projectApi.detachTeam(projectId, detachTeamId);
      toast.success('Team detached from project.');
      setDetachTeamId(null);
      loadProjectData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDetachLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (taskForm.name.trim().length < 5 || taskForm.name.trim().length > 30) {
      toast.error('Task name must be between 5 and 30 characters.');
      return;
    }
    if (taskForm.description.trim().length < 5 || taskForm.description.trim().length > 200) {
      toast.error('Description must be between 5 and 200 characters.');
      return;
    }
    if (!taskForm.assignedTo) {
      toast.error('Please select an assignee.');
      return;
    }

    setCreateTaskLoading(true);
    try {
      await taskApi.create(projectId, {
        name: taskForm.name.trim(),
        description: taskForm.description.trim(),
        assignedTo: taskForm.assignedTo,
        priority: taskForm.priority,
        dueDate: taskForm.dueDate || undefined,
      });
      toast.success('Task created.');
      setCreateTaskModalOpen(false);
      setTaskForm({ name: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
      loadProjectData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreateTaskLoading(false);
    }
  };

  const handleEditTask = async (e) => {
    e.preventDefault();
    if (editTaskForm.name.trim().length < 5 || editTaskForm.name.trim().length > 30) {
      toast.error('Task name must be between 5 and 30 characters.');
      return;
    }
    if (editTaskForm.description.trim().length < 5 || editTaskForm.description.trim().length > 200) {
      toast.error('Description must be between 5 and 200 characters.');
      return;
    }

    setEditTaskLoading(true);
    try {
      await taskApi.update(editTask._id, {
        name: editTaskForm.name.trim(),
        description: editTaskForm.description.trim(),
        priority: editTaskForm.priority,
        dueDate: editTaskForm.dueDate || null,
      });

      const currentAssigneeId = editTask.assignedTo?._id || editTask.assignedTo;
      if (editTaskForm.assignedTo && editTaskForm.assignedTo !== currentAssigneeId) {
        await taskApi.assign(editTask._id, editTaskForm.assignedTo);
      }

      toast.success('Task updated.');
      setEditTask(null);
      loadProjectData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEditTaskLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskId) return;
    setDeleteLoading(true);
    try {
      await taskApi.delete(deleteTaskId);
      toast.success('Task deleted.');
      setDeleteTaskId(null);
      loadProjectData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    const previous = tasks;
    setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await taskApi.updateStatus(taskId, newStatus);
      toast.success(`Moved to ${newStatus === 'In-progress' ? 'In Progress' : newStatus}.`);
    } catch (err) {
      setTasks(previous);
      toast.error(err.message);
    }
  };

  const openEditTaskModal = (task) => {
    setEditTask(task);
    setEditTaskForm({
      name: task.name,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      assignedTo: task.assignedTo?._id || '',
    });
  };

  const filteredTasks = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.assignedTo?.name || '').toLowerCase().includes(q);
      const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, taskSearch, priorityFilter]);

  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const overdueCount = tasks.filter((t) => isTaskOverdue(t)).length;
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : project?.status === 'Completed' ? 100 : 0;

  if (loading) {
    return (
      <div>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/projects" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={15} aria-hidden="true" /> Back to Projects
          </Link>
        </div>
        <TableSkeleton rows={5} columns={5} />
      </div>
    );
  }

  if (!project) {
    return (
      <ErrorState
        title="Project not found"
        message={error || 'This project does not exist or you do not have access to it.'}
        onRetry={() => navigate('/projects')}
      />
    );
  }

  const attachedTeamIds = new Set(attachedTeams.map((tp) => tp.teamId?._id || tp.teamId));
  const availableTeamsToAttach = allTeams.filter((t) => !attachedTeamIds.has(t._id));

  return (
    <div>
      {/* Back navigation */}
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/projects" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, color: 'var(--text-muted)' }}>
          <ArrowLeft size={15} aria-hidden="true" /> Back to Projects
        </Link>
      </div>

      {/* Project Summary Card */}
      <section className="card card-padded" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ minWidth: 0, flex: '1 1 320px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
              <h1 className="page-title" style={{ fontSize: '1.375rem' }}>{project.projectName}</h1>
              <ProjectStatusBadge status={project.status} />
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, maxWidth: '720px' }}>
              {project.description}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {isAdmin && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAttachModalOpen(true)}>
                <Users size={15} aria-hidden="true" /> Attach Team
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (attachedTeams.length === 0) {
                  toast.error('Attach at least one team to this project before creating tasks.');
                  return;
                }
                setCreateTaskModalOpen(true);
              }}
            >
              <Plus size={15} aria-hidden="true" /> Add Task
            </button>
          </div>
        </div>

        <div style={{ maxWidth: 420, marginBottom: '1rem' }}>
          <ProgressBar
            value={progressPct}
            label={`Completion (${completedCount}/${tasks.length} tasks)`}
            height={7}
          />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            paddingTop: '0.875rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.8125rem',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
          }}
        >
          <span>
            Owner: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{project.createdBy?.name || 'Admin'}</strong>
          </span>
          <span>
            Attached teams: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{attachedTeams.length}</strong>
          </span>
          <span>
            Total tasks: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{tasks.length}</strong>
          </span>
          {overdueCount > 0 && (
            <span style={{ color: 'var(--danger-text)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <AlertCircle size={14} aria-hidden="true" /> {overdueCount} overdue
            </span>
          )}
        </div>
      </section>

      {/* Tabs */}
      <div className="tabs-bar" role="tablist" aria-label="Project sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tasks'}
          className={`tab-btn ${activeTab === 'tasks' ? 'tab-btn-active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          <span>Tasks</span>
          <span className="tab-count">{tasks.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'teams'}
          className={`tab-btn ${activeTab === 'teams' ? 'tab-btn-active' : ''}`}
          onClick={() => setActiveTab('teams')}
        >
          <span>Attached Teams</span>
          <span className="tab-count">{attachedTeams.length}</span>
        </button>
      </div>

      {/* ── TASKS TAB ─────────────────────────────────────────── */}
      {activeTab === 'tasks' && (
        <div>
          {attachedTeams.length === 0 && (
            <div
              className="alert alert-warning"
              style={{
                marginBottom: '1.25rem',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
              }}
            >
              <span>
                <strong>Action required:</strong> No teams are attached to this project yet. Attach a team before creating and assigning tasks.
              </span>
              {isAdmin && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAttachModalOpen(true)}>
                  Attach team
                </button>
              )}
            </div>
          )}

          {/* Task Filter & View Toolbar */}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flex: '1 1 280px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
                <Search
                  size={15}
                  color="var(--text-subtle)"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  type="search"
                  placeholder="Search tasks or assignee..."
                  aria-label="Search tasks"
                  className="form-input"
                  style={{ paddingLeft: '2.1rem', paddingTop: '0.45rem', paddingBottom: '0.45rem' }}
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                />
              </div>

              <select
                aria-label="Filter by priority"
                className="form-select"
                style={{ width: 'auto', paddingTop: '0.45rem', paddingBottom: '0.45rem' }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All priorities</option>
                <option value="High">High priority</option>
                <option value="Medium">Medium priority</option>
                <option value="Low">Low priority</option>
              </select>
            </div>

            <div className="segmented" role="group" aria-label="Task view mode">
              <button
                type="button"
                className={`segmented-item ${taskViewMode === 'kanban' ? 'segmented-item-active' : ''}`}
                onClick={() => setTaskViewMode('kanban')}
              >
                <LayoutGrid size={14} aria-hidden="true" /> Board
              </button>
              <button
                type="button"
                className={`segmented-item ${taskViewMode === 'table' ? 'segmented-item-active' : ''}`}
                onClick={() => setTaskViewMode('table')}
              >
                <List size={14} aria-hidden="true" /> List
              </button>
            </div>
          </div>

          {taskViewMode === 'kanban' ? (
            <div className="kanban-grid">
              {KANBAN_COLUMNS.map((column) => {
                const columnTasks = filteredTasks.filter((t) => t.status === column.key);
                const ColIcon = column.icon;

                return (
                  <div key={column.key} className="kanban-column">
                    <div className="kanban-column-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <ColIcon size={15} color={column.color} aria-hidden="true" />
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {column.label}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '0.125rem 0.5rem',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {columnTasks.length}
                      </span>
                    </div>

                    {columnTasks.length === 0 ? (
                      <div
                        style={{
                          padding: '2rem 0.75rem',
                          textAlign: 'center',
                          fontSize: '0.8125rem',
                          color: 'var(--text-muted)',
                          border: '1px dashed var(--border-default)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      >
                        No tasks in {column.label}
                      </div>
                    ) : (
                      columnTasks.map((task) => {
                        const overdue = isTaskOverdue(task);
                        return (
                          <article key={task._id} className={`kanban-card ${overdue ? 'kanban-card-overdue' : ''}`}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.4rem' }}>
                              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.35 }}>
                                {task.name}
                              </h3>
                              <PriorityBadge priority={task.priority} />
                            </div>

                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                              {task.description}
                            </p>

                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.5rem',
                                fontSize: '0.75rem',
                                marginBottom: '0.75rem',
                                flexWrap: 'wrap',
                              }}
                            >
                              {task.dueDate ? (
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    color: overdue ? 'var(--danger-text)' : 'var(--text-muted)',
                                    fontWeight: overdue ? 600 : 500,
                                  }}
                                >
                                  {overdue ? <AlertCircle size={12} aria-hidden="true" /> : <Calendar size={12} aria-hidden="true" />}
                                  {formatShortDate(task.dueDate)}
                                  {overdue && ' (Overdue)'}
                                </span>
                              ) : (
                                <span style={{ color: 'var(--text-subtle)' }}>No due date</span>
                              )}

                              {task.assignedTo && (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)' }}>
                                  <Avatar name={task.assignedTo.name || 'Member'} src={task.assignedTo.profilePicture} size={22} />
                                  <span className="truncate" style={{ maxWidth: 110, fontWeight: 500 }}>
                                    {task.assignedTo.name}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div
                              style={{
                                paddingTop: '0.625rem',
                                borderTop: '1px solid var(--border-subtle)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.5rem',
                              }}
                            >
                              <select
                                aria-label={`Update status for ${task.name}`}
                                className="form-select"
                                style={{
                                  width: 'auto',
                                  padding: '0.25rem 0.5rem',
                                  fontSize: '0.75rem',
                                  borderRadius: 'var(--radius-sm)',
                                }}
                                value={task.status}
                                onChange={(e) => handleStatusChange(task._id, e.target.value)}
                              >
                                <option value="Todo">To Do</option>
                                <option value="In-progress">In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>

                              <div style={{ display: 'inline-flex', gap: '0.2rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-icon-sm"
                                  onClick={() => openEditTaskModal(task)}
                                  title="Edit task"
                                  aria-label={`Edit ${task.name}`}
                                >
                                  <Edit2 size={13} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-ghost btn-icon-sm"
                                  onClick={() => setDeleteTaskId(task._id)}
                                  title="Delete task"
                                  aria-label={`Delete ${task.name}`}
                                >
                                  <Trash2 size={13} aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              compact
              icon={Circle}
              title="No matching tasks"
              description="Adjust your search or priority filter, or create a new task."
            />
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Assignee</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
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
                          {task.assignedTo ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Avatar name={task.assignedTo.name} src={task.assignedTo.profilePicture} size={24} />
                              <span style={{ whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{task.assignedTo.name}</span>
                            </div>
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
                            aria-label={`Status for ${task.name}`}
                            className="form-select"
                            style={{ width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            value={task.status}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          >
                            <option value="Todo">To Do</option>
                            <option value="In-progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-icon-sm"
                              onClick={() => openEditTaskModal(task)}
                              aria-label={`Edit ${task.name}`}
                            >
                              <Edit2 size={14} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-icon-sm"
                              onClick={() => setDeleteTaskId(task._id)}
                              aria-label={`Delete ${task.name}`}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── ATTACHED TEAMS TAB ────────────────────────────────── */}
      {activeTab === 'teams' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h2 className="section-title">Teams assigned to this project</h2>
            {isAdmin && availableTeamsToAttach.length > 0 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setAttachModalOpen(true)}>
                <Plus size={14} aria-hidden="true" /> Attach Team
              </button>
            )}
          </div>

          {attachedTeams.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No teams attached"
              description="Attach a team so its members can be assigned tasks on this project."
              action={
                isAdmin && availableTeamsToAttach.length > 0 ? (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setAttachModalOpen(true)}>
                    <Plus size={15} aria-hidden="true" /> Attach Team
                  </button>
                ) : null
              }
            />
          ) : (
            <div className="grid-cards-3">
              {attachedTeams.map((tp) => {
                const team = tp.teamId;
                if (!team) return null;
                return (
                  <div key={tp._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{team.teamName}</h3>
                      {isAdmin && (
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          style={{ padding: '0.25rem 0.5rem' }}
                          onClick={() => setDetachTeamId(team._id)}
                        >
                          Detach
                        </button>
                      )}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5, flex: 1 }}>
                      {team.description || 'No description provided.'}
                    </p>
                    <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                      <Link
                        to={`/teams/${team._id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'var(--primary)',
                        }}
                      >
                        View team roster <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Attach Team Modal */}
      {attachModalOpen && (
        <Modal
          title="Attach team to project"
          description="Members of attached teams become eligible for task assignments."
          onClose={() => setAttachModalOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setAttachModalOpen(false)} disabled={attachLoading}>
                Cancel
              </button>
              <button
                type="submit"
                form="attach-team-form"
                className="btn btn-primary"
                disabled={attachLoading || !selectedTeamId}
              >
                {attachLoading ? 'Attaching...' : 'Attach team'}
              </button>
            </>
          }
        >
          <form id="attach-team-form" onSubmit={handleAttachTeam}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="select-team">
                Organization team
              </label>
              {availableTeamsToAttach.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  All available teams are already attached, or no teams exist yet.
                </p>
              ) : (
                <select
                  id="select-team"
                  className="form-select"
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  required
                >
                  <option value="">Select a team...</option>
                  {availableTeamsToAttach.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.teamName}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </form>
        </Modal>
      )}

      {/* Create Task Modal */}
      {createTaskModalOpen && (
        <Modal
          title="Create task"
          description={`Add a deliverable to ${project.projectName}.`}
          onClose={() => setCreateTaskModalOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setCreateTaskModalOpen(false)} disabled={createTaskLoading}>
                Cancel
              </button>
              <button
                type="submit"
                form="create-task-form"
                className="btn btn-primary"
                disabled={createTaskLoading || assignableMembers.length === 0}
              >
                {createTaskLoading ? 'Creating...' : 'Create task'}
              </button>
            </>
          }
        >
          <form id="create-task-form" onSubmit={handleCreateTask}>
            <div className="form-group">
              <label className="form-label" htmlFor="task-name">
                Task name
              </label>
              <input
                id="task-name"
                type="text"
                required
                className="form-input"
                placeholder="e.g. Build login form validation"
                value={taskForm.name}
                onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
                minLength={5}
                maxLength={30}
                autoFocus
              />
              <span className="form-hint">{taskForm.name.length}/30 characters (min 5)</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">
                Description
              </label>
              <textarea
                id="task-desc"
                required
                className="form-textarea"
                placeholder="Include acceptance criteria or implementation notes..."
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                minLength={5}
                maxLength={200}
              />
              <span className="form-hint">{taskForm.description.length}/200 characters (min 5)</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-assignee">
                Assignee
              </label>
              {assignableMembers.length === 0 ? (
                <div className="alert alert-danger" style={{ fontSize: '0.8125rem' }}>
                  No members found in attached teams. Add members to an attached team first.
                </div>
              ) : (
                <select
                  id="task-assignee"
                  className="form-select"
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  required
                >
                  <option value="">Select a team member...</option>
                  {assignableMembers.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.email})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-row-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="task-priority">
                  Priority
                </label>
                <select
                  id="task-priority"
                  className="form-select"
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="task-due">
                  Due date (optional)
                </label>
                <input
                  id="task-due"
                  type="date"
                  className="form-input"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Task Modal */}
      {editTask && (
        <Modal
          title="Edit task"
          onClose={() => setEditTask(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditTask(null)} disabled={editTaskLoading}>
                Cancel
              </button>
              <button type="submit" form="edit-task-form" className="btn btn-primary" disabled={editTaskLoading}>
                {editTaskLoading ? 'Saving...' : 'Save changes'}
              </button>
            </>
          }
        >
          <form id="edit-task-form" onSubmit={handleEditTask}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-task-name">
                Task name
              </label>
              <input
                id="edit-task-name"
                type="text"
                required
                className="form-input"
                value={editTaskForm.name}
                onChange={(e) => setEditTaskForm({ ...editTaskForm, name: e.target.value })}
                minLength={5}
                maxLength={30}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-task-desc">
                Description
              </label>
              <textarea
                id="edit-task-desc"
                required
                className="form-textarea"
                value={editTaskForm.description}
                onChange={(e) => setEditTaskForm({ ...editTaskForm, description: e.target.value })}
                minLength={5}
                maxLength={200}
              />
            </div>

            {assignableMembers.length > 0 && (
              <div className="form-group">
                <label className="form-label" htmlFor="edit-task-assignee">
                  Assignee
                </label>
                <select
                  id="edit-task-assignee"
                  className="form-select"
                  value={editTaskForm.assignedTo}
                  onChange={(e) => setEditTaskForm({ ...editTaskForm, assignedTo: e.target.value })}
                >
                  {assignableMembers.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-row-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="edit-task-priority">
                  Priority
                </label>
                <select
                  id="edit-task-priority"
                  className="form-select"
                  value={editTaskForm.priority}
                  onChange={(e) => setEditTaskForm({ ...editTaskForm, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="edit-task-due">
                  Due date
                </label>
                <input
                  id="edit-task-due"
                  type="date"
                  className="form-input"
                  value={editTaskForm.dueDate}
                  onChange={(e) => setEditTaskForm({ ...editTaskForm, dueDate: e.target.value })}
                />
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Task Confirm */}
      {deleteTaskId && (
        <ConfirmDialog
          title="Delete task"
          message="Are you sure you want to delete this task? This action cannot be undone."
          confirmLabel="Delete task"
          onConfirm={handleDeleteTask}
          onCancel={() => setDeleteTaskId(null)}
          loading={deleteLoading}
        />
      )}

      {/* Detach Team Confirm */}
      {detachTeamId && (
        <ConfirmDialog
          title="Detach team"
          message="Are you sure you want to detach this team from the project?"
          confirmLabel="Detach team"
          onConfirm={handleDetachTeam}
          onCancel={() => setDetachTeamId(null)}
          loading={detachLoading}
        />
      )}
    </div>
  );
}
