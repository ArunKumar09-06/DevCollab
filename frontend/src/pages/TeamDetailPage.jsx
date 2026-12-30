import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Users, UserPlus, Trash2, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { teamApi, orgApi } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { RoleBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/Skeleton';
import { formatFullDate } from '../utils/helpers';

export default function TeamDetailPage() {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const toast = useToast();

  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [orgMembers, setOrgMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Member Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  // Remove Member Confirm
  const [removeUserId, setRemoveUserId] = useState(null);
  const [removeLoading, setRemoveLoading] = useState(false);

  const loadTeamData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [teamRes, membersRes, orgMembersRes] = await Promise.allSettled([
        teamApi.getById(teamId),
        teamApi.getMembers(teamId),
        orgApi.getMembers(),
      ]);

      if (teamRes.status === 'fulfilled') {
        setTeam(teamRes.value.data.data);
      } else {
        setTeam(null);
        setError(teamRes.reason?.message || 'Team not found.');
      }

      if (membersRes.status === 'fulfilled') setMembers(membersRes.value.data.data || []);
      if (orgMembersRes.status === 'fulfilled') setOrgMembers(orgMembersRes.value.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    loadTeamData();
  }, [loadTeamData]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;

    setAddLoading(true);
    try {
      await teamApi.addMember(teamId, selectedUserId);
      toast.success('Member added to team.');
      setAddModalOpen(false);
      setSelectedUserId('');
      loadTeamData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!removeUserId) return;
    setRemoveLoading(true);
    try {
      await teamApi.removeMember(teamId, removeUserId);
      toast.success('Member removed from team.');
      setRemoveUserId(null);
      loadTeamData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRemoveLoading(false);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      const u = m.userId;
      if (!u) return false;
      if (!q) return true;
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    });
  }, [members, searchQuery]);

  if (loading) {
    return (
      <div>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/teams" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={15} aria-hidden="true" /> Back to Teams
          </Link>
        </div>
        <TableSkeleton rows={5} columns={4} />
      </div>
    );
  }

  if (!team) {
    return (
      <ErrorState
        title="Team not found"
        message={error || 'The team does not exist or has been deleted.'}
        onRetry={() => navigate('/teams')}
      />
    );
  }

  const currentMemberUserIds = new Set(members.map((m) => m.userId?._id));
  const availableOrgMembers = orgMembers.filter((u) => !currentMemberUserIds.has(u._id));
  const adminCount = members.filter((m) => m.userId?.role === 'admin').length;

  return (
    <div>
      {/* Back Navigation */}
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/teams" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, color: 'var(--text-muted)' }}>
          <ArrowLeft size={15} aria-hidden="true" /> Back to Teams
        </Link>
      </div>

      {/* Team Summary Card */}
      <section className="card card-padded" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start', minWidth: 0, flex: '1 1 300px' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-lg)',
                background: 'var(--primary-soft)',
                border: '1px solid var(--primary-border)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Users size={21} aria-hidden="true" />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 className="page-title" style={{ fontSize: '1.375rem' }}>{team.teamName}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginTop: '0.3rem', maxWidth: 680 }}>
                {team.description || 'No description provided for this team.'}
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (availableOrgMembers.length === 0) {
                  toast.info('All organization members are already in this team.');
                  return;
                }
                setAddModalOpen(true);
              }}
            >
              <UserPlus size={15} aria-hidden="true" /> Add Member
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            paddingTop: '1rem',
            marginTop: '1.25rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.8125rem',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
          }}
        >
          <span>
            Created by: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{team.createdBy?.name || 'Admin'}</strong>
          </span>
          <span>
            Total members: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{members.length}</strong>
          </span>
          <span>
            Admins: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{adminCount}</strong>
          </span>
        </div>
      </section>

      {/* Roster Header & Search */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 className="section-title">Team Roster</h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
            {members.length} member{members.length === 1 ? '' : 's'} assigned to this team
          </p>
        </div>

        {members.length > 0 && (
          <div style={{ position: 'relative', width: '100%', maxWidth: 260 }}>
            <Search
              size={14}
              color="var(--text-subtle)"
              aria-hidden="true"
              style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="search"
              placeholder="Filter members..."
              aria-label="Filter team members"
              className="form-input"
              style={{ paddingLeft: '2.1rem', paddingTop: '0.4rem', paddingBottom: '0.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      {filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchQuery ? 'No matching members' : 'No members in this team'}
          description={
            searchQuery
              ? 'No roster members match your filter.'
              : 'Add organization members to start collaborating on attached projects.'
          }
          action={
            !searchQuery && isAdmin && availableOrgMembers.length > 0 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setAddModalOpen(true)}>
                <UserPlus size={15} aria-hidden="true" /> Add Member
              </button>
            ) : null
          }
        />
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((m) => {
                const u = m.userId;
                const isCurrent = u._id === user?.id;

                return (
                  <tr key={m._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <Avatar name={u.name} src={u.profilePicture} size={32} />
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {u.name}
                          {isCurrent && (
                            <span style={{ color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 500, marginLeft: '0.35rem' }}>
                              (You)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <RoleBadge role={u.role} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatFullDate(m.joinedAt)}</td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-icon-sm"
                          onClick={() => setRemoveUserId(u._id)}
                          title={`Remove ${u.name} from team`}
                          aria-label={`Remove ${u.name} from team`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Member Modal */}
      {addModalOpen && (
        <Modal
          title="Add member to team"
          description="Select an organization member to include on this team roster."
          onClose={() => setAddModalOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setAddModalOpen(false)} disabled={addLoading}>
                Cancel
              </button>
              <button
                type="submit"
                form="add-member-form"
                className="btn btn-primary"
                disabled={addLoading || !selectedUserId}
              >
                {addLoading ? 'Adding...' : 'Add member'}
              </button>
            </>
          }
        >
          <form id="add-member-form" onSubmit={handleAddMember}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="select-user">
                Organization member
              </label>
              <select
                id="select-user"
                className="form-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                <option value="">Select a member...</option>
                {availableOrgMembers.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.email}) — {u.role}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </Modal>
      )}

      {/* Remove Member Confirm */}
      {removeUserId && (
        <ConfirmDialog
          title="Remove team member"
          message="Are you sure you want to remove this member from the team? They will no longer be eligible for new task assignments on projects attached to this team."
          confirmLabel="Remove member"
          onConfirm={handleRemoveMember}
          onCancel={() => setRemoveUserId(null)}
          loading={removeLoading}
        />
      )}
    </div>
  );
}
