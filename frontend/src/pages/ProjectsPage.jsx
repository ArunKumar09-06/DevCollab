import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  Search,
  ChevronRight,
  Edit2,
  LayoutGrid,
  List,
  Users,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectApi, taskApi } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import ProgressBar from '../components/ProgressBar';
import { CardGridSkeleton, TableSkeleton } from '../components/Skeleton';
import { ProjectStatusBadge } from '../components/StatusBadge';
import { formatShortDate } from '../utils/helpers';

const STATUS_FILTERS = ['All', 'Active', 'Completed'];

export default function ProjectsPage() {
  const { isAdmin, hasOrg } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectMeta, setProjectMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  // Create Project Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ projectName: '', description: '' });
  const [createLoading, setCreateLoading] = useState(false);

  // Edit Project Modal
  const [editProject, setEditProject] = useState(null);
  const [editForm, setEditForm] = useState({ projectName: '', description: '', status: 'Active' });
  const [editLoading, setEditLoading] = useState(false);

  const fetchProjects = useCallback(async () => {
    if (!hasOrg) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await projectApi.getAll();
      const list = res.data.data || [];
      setProjects(list);

      // Load real task counts & attached team counts per project
      if (list.length > 0) {
        const metaEntries = await Promise.all(
          list.map(async (p) => {
            const [tasksRes, teamsRes] = await Promise.allSettled([
              taskApi.getByProject(p._id),
              projectApi.getAttachedTeams(p._id),
            ]);
            const tasks = tasksRes.status === 'fulfilled' ? tasksRes.value.data.data || [] : [];
            const teams = teamsRes.status === 'fulfilled' ? teamsRes.value.data.data || [] : [];
            const completed = tasks.filter((t) => t.status === 'Completed').length;
            const nextDueTask = tasks
              .filter((t) => t.dueDate && t.status !== 'Completed')
              .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
            return [
              p._id,
              {
                totalTasks: tasks.length,
                completedTasks: completed,
                progress: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : p.status === 'Completed' ? 100 : 0,
                teamCount: teams.length,
                nextDeadline: nextDueTask?.dueDate || null,
              },
            ];
          })
        );
        setProjectMeta(Object.fromEntries(metaEntries));
      } else {
        setProjectMeta({});
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hasOrg]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const name = createForm.projectName.trim();
    const desc = createForm.description.trim();
    if (name.length < 5 || name.length > 30) {
      toast.error('Project name must be between 5 and 30 characters.');
      return;
    }
    if (desc.length < 5 || desc.length > 200) {
      toast.error('Description must be between 5 and 200 characters.');
      return;
    }

    setCreateLoading(true);
    try {
      await projectApi.create({ projectName: name, description: desc });
      toast.success('Project created successfully.');
      setCreateModalOpen(false);
      setCreateForm({ projectName: '', description: '' });
      fetchProjects();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const name = editForm.projectName.trim();
    const desc = editForm.description.trim();
    if (name.length < 5 || name.length > 30) {
      toast.error('Project name must be between 5 and 30 characters.');
      return;
    }
    if (desc.length < 5 || desc.length > 200) {
      toast.error('Description must be between 5 and 200 characters.');
      return;
    }

    setEditLoading(true);
    try {
      await projectApi.update(editProject._id, {
        projectName: name,
        description: desc,
        status: editForm.status,
      });
      toast.success('Project updated.');
      setEditProject(null);
      fetchProjects();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const openEditModal = (project, e) => {
    e.stopPropagation();
    setEditProject(project);
    setEditForm({
      projectName: project.projectName,
      description: project.description,
      status: project.status,
    });
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesSearch =
        !q ||
        p.projectName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">
            Track initiatives, monitor task progress, and coordinate attached teams.
          </p>
        </div>

        {isAdmin && hasOrg && (
          <button type="button" className="btn btn-primary" onClick={() => setCreateModalOpen(true)}>
            <Plus size={16} aria-hidden="true" /> New Project
          </button>
        )}
      </div>

      {/* Toolbar */}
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
        <div className="segmented" role="group" aria-label="Filter projects by status">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              className={`segmented-item ${statusFilter === status ? 'segmented-item-active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flex: '1 1 260px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 300 }}>
            <Search
              size={15}
              color="var(--text-subtle)"
              aria-hidden="true"
              style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="search"
              placeholder="Search projects..."
              aria-label="Search projects"
              className="form-input"
              style={{ paddingLeft: '2.1rem', paddingTop: '0.45rem', paddingBottom: '0.45rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="segmented" role="group" aria-label="Switch layout view">
            <button
              type="button"
              className={`segmented-item ${viewMode === 'grid' ? 'segmented-item-active' : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
            >
              <LayoutGrid size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`segmented-item ${viewMode === 'table' ? 'segmented-item-active' : ''}`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              title="Table view"
            >
              <List size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        viewMode === 'grid' ? <CardGridSkeleton count={6} /> : <TableSkeleton rows={5} columns={6} />
      ) : error ? (
        <ErrorState title="Could not load projects" message={error} onRetry={fetchProjects} />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={searchQuery || statusFilter !== 'All' ? 'No matching projects' : 'No projects yet'}
          description={
            searchQuery || statusFilter !== 'All'
              ? 'Try clearing your search query or switching the status filter.'
              : isAdmin
              ? 'Create your first project to organize tasks and attach teams.'
              : 'Projects created by your organization admin will appear here.'
          }
          action={
            isAdmin && !searchQuery && statusFilter === 'All' && hasOrg ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateModalOpen(true)}>
                <Plus size={15} aria-hidden="true" /> Create Project
              </button>
            ) : null
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid-cards-3">
          {filteredProjects.map((project) => {
            const meta = projectMeta[project._id] || {
              totalTasks: 0,
              completedTasks: 0,
              progress: 0,
              teamCount: 0,
              nextDeadline: null,
            };

            return (
              <article
                key={project._id}
                className="card card-hoverable"
                onClick={() => navigate(`/projects/${project._id}`)}
                style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.875rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.35 }}>
                    {project.projectName}
                  </h2>
                  <ProjectStatusBadge status={project.status} />
                </div>

                <p className="line-clamp-2" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55, flex: 1 }}>
                  {project.description}
                </p>

                <ProgressBar
                  value={meta.progress}
                  label={
                    meta.totalTasks > 0
                      ? `${meta.completedTasks}/${meta.totalTasks} tasks`
                      : 'No tasks yet'
                  }
                  height={6}
                />

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Users size={13} aria-hidden="true" />
                    {meta.teamCount} team{meta.teamCount === 1 ? '' : 's'}
                  </span>
                  {meta.nextDeadline && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={13} aria-hidden="true" />
                      Due {formatShortDate(meta.nextDeadline)}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span className="truncate">Owner: {project.createdBy?.name || 'Admin'}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                    {isAdmin && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon-sm"
                        onClick={(e) => openEditModal(project, e)}
                        title="Edit project"
                        aria-label={`Edit ${project.projectName}`}
                      >
                        <Edit2 size={13} aria-hidden="true" />
                      </button>
                    )}
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.15rem', color: 'var(--primary)', fontWeight: 600 }}>
                      Open <ChevronRight size={14} aria-hidden="true" />
                    </span>
                  </div>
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
                <th>Project</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Teams</th>
                <th>Next Deadline</th>
                <th>Owner</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((project) => {
                const meta = projectMeta[project._id] || {
                  totalTasks: 0,
                  completedTasks: 0,
                  progress: 0,
                  teamCount: 0,
                  nextDeadline: null,
                };

                return (
                  <tr
                    key={project._id}
                    className="table-row-clickable"
                    onClick={() => navigate(`/projects/${project._id}`)}
                  >
                    <td style={{ maxWidth: 280 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{project.projectName}</div>
                      <div className="truncate" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                        {project.description}
                      </div>
                    </td>
                    <td>
                      <ProjectStatusBadge status={project.status} />
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <ProgressBar value={meta.progress} height={5} />
                    </td>
                    <td>{meta.teamCount}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {meta.nextDeadline ? formatShortDate(meta.nextDeadline) : '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{project.createdBy?.name || 'Admin'}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        {isAdmin && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon-sm"
                            onClick={(e) => openEditModal(project, e)}
                            title="Edit project"
                            aria-label={`Edit ${project.projectName}`}
                          >
                            <Edit2 size={14} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/projects/${project._id}`);
                          }}
                          style={{ color: 'var(--primary)' }}
                        >
                          View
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

      {/* Create Project Modal */}
      {createModalOpen && (
        <Modal
          title="Create project"
          description="Set up a new project workspace to organize tasks and teams."
          onClose={() => setCreateModalOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setCreateModalOpen(false)} disabled={createLoading}>
                Cancel
              </button>
              <button type="submit" form="create-project-form" className="btn btn-primary" disabled={createLoading}>
                {createLoading ? 'Creating...' : 'Create project'}
              </button>
            </>
          }
        >
          <form id="create-project-form" onSubmit={handleCreateSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="new-proj-name">
                Project name
              </label>
              <input
                id="new-proj-name"
                type="text"
                required
                className="form-input"
                placeholder="e.g. Mobile App Redesign"
                value={createForm.projectName}
                onChange={(e) => setCreateForm({ ...createForm, projectName: e.target.value })}
                minLength={5}
                maxLength={30}
                autoFocus
              />
              <span className="form-hint">{createForm.projectName.length}/30 characters (min 5)</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="new-proj-desc">
                Description
              </label>
              <textarea
                id="new-proj-desc"
                required
                className="form-textarea"
                placeholder="Summarize the project scope, goals, and key deliverables..."
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                minLength={5}
                maxLength={200}
              />
              <span className="form-hint">{createForm.description.length}/200 characters (min 5)</span>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Project Modal */}
      {editProject && (
        <Modal
          title="Edit project"
          onClose={() => setEditProject(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditProject(null)} disabled={editLoading}>
                Cancel
              </button>
              <button type="submit" form="edit-project-form" className="btn btn-primary" disabled={editLoading}>
                {editLoading ? 'Saving...' : 'Save changes'}
              </button>
            </>
          }
        >
          <form id="edit-project-form" onSubmit={handleEditSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-proj-name">
                Project name
              </label>
              <input
                id="edit-proj-name"
                type="text"
                required
                className="form-input"
                value={editForm.projectName}
                onChange={(e) => setEditForm({ ...editForm, projectName: e.target.value })}
                minLength={5}
                maxLength={30}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-proj-desc">
                Description
              </label>
              <textarea
                id="edit-proj-desc"
                required
                className="form-textarea"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                minLength={5}
                maxLength={200}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="edit-proj-status">
                Status
              </label>
              <select
                id="edit-proj-status"
                className="form-select"
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
