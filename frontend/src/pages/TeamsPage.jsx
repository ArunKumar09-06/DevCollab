import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Edit2, Trash2, ChevronRight, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { teamApi } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Avatar from '../components/Avatar';
import { CardGridSkeleton } from '../components/Skeleton';

export default function TeamsPage() {
  const { isAdmin, hasOrg } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [teamMembersMap, setTeamMembersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Team Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ teamName: '', description: '' });
  const [createLoading, setCreateLoading] = useState(false);

  // Edit Team Modal
  const [editTeam, setEditTeam] = useState(null);
  const [editForm, setEditForm] = useState({ teamName: '', description: '' });
  const [editLoading, setEditLoading] = useState(false);

  // Delete Team Confirm
  const [deleteTeamId, setDeleteTeamId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTeams = useCallback(async () => {
    if (!hasOrg) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await teamApi.getAll();
      const list = res.data.data || [];
      setTeams(list);

      if (list.length > 0) {
        const results = await Promise.allSettled(
          list.map((t) => teamApi.getMembers(t._id))
        );
        const map = {};
        list.forEach((t, idx) => {
          const r = results[idx];
          map[t._id] = r.status === 'fulfilled' ? r.value.data.data || [] : [];
        });
        setTeamMembersMap(map);
      } else {
        setTeamMembersMap({});
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hasOrg]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const teamName = createForm.teamName.trim();
    if (teamName.length < 3 || teamName.length > 30) {
      toast.error('Team name must be between 3 and 30 characters.');
      return;
    }

    setCreateLoading(true);
    try {
      await teamApi.create({ teamName, description: createForm.description.trim() });
      toast.success('Team created successfully.');
      setCreateModalOpen(false);
      setCreateForm({ teamName: '', description: '' });
      fetchTeams();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const teamName = editForm.teamName.trim();
    if (teamName.length < 3 || teamName.length > 30) {
      toast.error('Team name must be between 3 and 30 characters.');
      return;
    }

    setEditLoading(true);
    try {
      await teamApi.update(editTeam._id, {
        teamName,
        description: editForm.description.trim(),
      });
      toast.success('Team updated.');
      setEditTeam(null);
      fetchTeams();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deleteTeamId) return;
    setDeleteLoading(true);
    try {
      await teamApi.delete(deleteTeamId);
      toast.success('Team deleted.');
      setDeleteTeamId(null);
      fetchTeams();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEditModal = (team, e) => {
    e.stopPropagation();
    setEditTeam(team);
    setEditForm({ teamName: team.teamName, description: team.description || '' });
  };

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.teamName.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q)
    );
  }, [teams, searchQuery]);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Teams</h1>
          <p className="page-subtitle">
            Organize functional squads and manage roster assignments across projects.
          </p>
        </div>

        {isAdmin && hasOrg && (
          <button type="button" className="btn btn-primary" onClick={() => setCreateModalOpen(true)}>
            <Plus size={16} aria-hidden="true" /> New Team
          </button>
        )}
      </div>

      {/* Search */}
      {teams.length > 0 && (
        <div style={{ marginBottom: '1.25rem', maxWidth: 320, position: 'relative' }}>
          <Search
            size={15}
            color="var(--text-subtle)"
            aria-hidden="true"
            style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="search"
            placeholder="Search teams..."
            aria-label="Search teams"
            className="form-input"
            style={{ paddingLeft: '2.1rem', paddingTop: '0.45rem', paddingBottom: '0.45rem' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      )}

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState title="Could not load teams" message={error} onRetry={fetchTeams} />
      ) : filteredTeams.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchQuery ? 'No matching teams' : 'No teams yet'}
          description={
            searchQuery
              ? 'Try another search term.'
              : isAdmin
              ? 'Create teams to group organization members and attach them to projects.'
              : 'Teams created by your organization admin will appear here.'
          }
          action={
            isAdmin && !searchQuery && hasOrg ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateModalOpen(true)}>
                <Plus size={15} aria-hidden="true" /> Create Team
              </button>
            ) : null
          }
        />
      ) : (
        <div className="grid-cards-3">
          {filteredTeams.map((team) => {
            const members = teamMembersMap[team._id] || [];
            const validMembers = members.map((m) => m.userId).filter(Boolean);
            const extraCount = Math.max(0, validMembers.length - 4);

            return (
              <article
                key={team._id}
                className="card card-hoverable"
                onClick={() => navigate(`/teams/${team._id}`)}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', height: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minWidth: 0 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--primary-soft)',
                        border: '1px solid var(--primary-border)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Users size={17} aria-hidden="true" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 className="truncate" style={{ fontSize: '1rem', fontWeight: 600 }}>
                        {team.teamName}
                      </h2>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Lead: {team.createdBy?.name || 'Admin'}
                      </div>
                    </div>
                  </div>

                  {isAdmin && (
                    <div style={{ display: 'inline-flex', gap: '0.15rem', flexShrink: 0 }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon-sm"
                        onClick={(e) => openEditModal(team, e)}
                        title="Edit team"
                        aria-label={`Edit ${team.teamName}`}
                      >
                        <Edit2 size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-icon-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTeamId(team._id);
                        }}
                        title="Delete team"
                        aria-label={`Delete ${team.teamName}`}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="line-clamp-2" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.55, flex: 1 }}>
                  {team.description || 'No description provided for this team.'}
                </p>

                {/* Member Preview Stack */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  {validMembers.length > 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {validMembers.slice(0, 4).map((u, i) => (
                        <div
                          key={u._id}
                          style={{
                            marginLeft: i === 0 ? 0 : -8,
                            borderRadius: '50%',
                            border: '2px solid var(--bg-surface)',
                          }}
                        >
                          <Avatar name={u.name} src={u.profilePicture} size={26} />
                        </div>
                      ))}
                      {extraCount > 0 && (
                        <span
                          style={{
                            marginLeft: -8,
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: 'var(--bg-surface-subtle)',
                            border: '2px solid var(--bg-surface)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          +{extraCount}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>No members yet</span>
                  )}

                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {validMembers.length} member{validMembers.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div
                  style={{
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.8125rem',
                    color: 'var(--primary)',
                    fontWeight: 600,
                  }}
                >
                  <span>{isAdmin ? 'Manage roster' : 'View roster'}</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Team Modal */}
      {createModalOpen && (
        <Modal
          title="Create team"
          description="Group organization members by function or product area."
          onClose={() => setCreateModalOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setCreateModalOpen(false)} disabled={createLoading}>
                Cancel
              </button>
              <button type="submit" form="create-team-form" className="btn btn-primary" disabled={createLoading}>
                {createLoading ? 'Creating...' : 'Create team'}
              </button>
            </>
          }
        >
          <form id="create-team-form" onSubmit={handleCreateSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="new-team-name">
                Team name
              </label>
              <input
                id="new-team-name"
                type="text"
                required
                className="form-input"
                placeholder="e.g. Platform Engineering"
                value={createForm.teamName}
                onChange={(e) => setCreateForm({ ...createForm, teamName: e.target.value })}
                minLength={3}
                maxLength={30}
                autoFocus
              />
              <span className="form-hint">{createForm.teamName.length}/30 characters (min 3)</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="new-team-desc">
                Description (optional)
              </label>
              <textarea
                id="new-team-desc"
                className="form-textarea"
                placeholder="Focus area or core responsibilities..."
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                maxLength={200}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Team Modal */}
      {editTeam && (
        <Modal
          title="Edit team"
          onClose={() => setEditTeam(null)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditTeam(null)} disabled={editLoading}>
                Cancel
              </button>
              <button type="submit" form="edit-team-form" className="btn btn-primary" disabled={editLoading}>
                {editLoading ? 'Saving...' : 'Save changes'}
              </button>
            </>
          }
        >
          <form id="edit-team-form" onSubmit={handleEditSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-team-name">
                Team name
              </label>
              <input
                id="edit-team-name"
                type="text"
                required
                className="form-input"
                value={editForm.teamName}
                onChange={(e) => setEditForm({ ...editForm, teamName: e.target.value })}
                minLength={3}
                maxLength={30}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="edit-team-desc">
                Description
              </label>
              <textarea
                id="edit-team-desc"
                className="form-textarea"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                maxLength={200}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Team Confirm */}
      {deleteTeamId && (
        <ConfirmDialog
          title="Delete team"
          message="Are you sure you want to delete this team? All member assignments and project attachments for this team will be removed."
          confirmLabel="Delete team"
          onConfirm={handleDeleteSubmit}
          onCancel={() => setDeleteTeamId(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}
