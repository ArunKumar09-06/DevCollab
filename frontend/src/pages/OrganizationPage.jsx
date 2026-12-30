import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Building2,
  Edit2,
  Copy,
  Check,
  Search,
  KeyRound,
  LogOut,
  Users,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orgApi } from '../api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Avatar from '../components/Avatar';
import ErrorState from '../components/ErrorState';
import { RoleBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/Skeleton';
import { formatFullDate } from '../utils/helpers';

export default function OrganizationPage() {
  const { user, isAdmin, hasOrg, refetchUser } = useAuth();
  const toast = useToast();

  const [organization, setOrganization] = useState(null);
  const [members, setMembers] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [myLeaveRequest, setMyLeaveRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Onboarding state
  const [createForm, setCreateForm] = useState({ orgName: '', description: '' });
  const [createLoading, setCreateLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);

  // Leave request state
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [reviewingRequest, setReviewingRequest] = useState(null);

  // Edit org modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ orgName: '', description: '' });
  const [editLoading, setEditLoading] = useState(false);

  const loadOrgData = useCallback(async () => {
    if (!hasOrg) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [orgRes, membersRes, requestsRes] = await Promise.allSettled([
        orgApi.getMe(),
        orgApi.getMembers(),
        isAdmin ? orgApi.getLeaveRequests() : Promise.resolve(null),
      ]);

      if (orgRes.status === 'fulfilled') {
        const orgData = orgRes.value.data.data;
        setOrganization(orgData);
        setEditForm({ orgName: orgData.orgName, description: orgData.description });
      } else {
        setError(orgRes.reason?.message || 'Failed to load organization details.');
      }

      if (membersRes.status === 'fulfilled') {
        setMembers(membersRes.value.data.data || []);
      }

      if (requestsRes.status === 'fulfilled' && requestsRes.value) {
        setLeaveRequests(requestsRes.value.data.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [hasOrg, isAdmin]);

  useEffect(() => {
    loadOrgData();
  }, [loadOrgData]);

  useEffect(() => {
    if (hasOrg && !isAdmin) {
      orgApi
        .getMyLeaveRequest()
        .then((res) => setMyLeaveRequest(res.data.data))
        .catch(() => setMyLeaveRequest(null));
    }
  }, [hasOrg, isAdmin]);

  const handleCopyInviteCode = async () => {
    if (!organization?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(organization.inviteCode);
      setCopiedCode(true);
      toast.success('Invite code copied to clipboard.');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.info(`Invite code: ${organization.inviteCode}`);
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    const orgName = createForm.orgName.trim();
    const description = createForm.description.trim();
    if (orgName.length < 5 || orgName.length > 30) {
      toast.error('Organization name must be between 5 and 30 characters.');
      return;
    }
    if (!description) {
      toast.error('Organization description is required.');
      return;
    }

    setCreateLoading(true);
    try {
      await orgApi.create({ orgName, description });
      toast.success('Organization created. You are now an admin.');
      await refetchUser();
      loadOrgData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleJoinOrg = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      toast.error('Enter a valid organization invite code.');
      return;
    }

    setJoinLoading(true);
    try {
      await orgApi.join(inviteCode.trim().toUpperCase());
      toast.success('You joined the organization successfully.');
      await refetchUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoinLoading(false);
    }
  };

  const handleRequestLeave = async () => {
    setLeaveLoading(true);
    try {
      const res = await orgApi.requestLeave();
      setMyLeaveRequest(res.data.data);
      setConfirmLeaveOpen(false);
      toast.success('Leave request submitted to the organization admin.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLeaveLoading(false);
    }
  };

  const handleReviewLeave = async (requestId, decision) => {
    setReviewingRequest(requestId);
    try {
      await orgApi.reviewLeaveRequest(requestId, decision);
      toast.success(
        decision === 'approve'
          ? 'Member released from the organization.'
          : 'Leave request declined.'
      );
      await loadOrgData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReviewingRequest(null);
    }
  };

  const handleUpdateOrg = async (e) => {
    e.preventDefault();
    const orgName = editForm.orgName.trim();
    if (orgName.length < 5 || orgName.length > 30) {
      toast.error('Organization name must be between 5 and 30 characters.');
      return;
    }

    setEditLoading(true);
    try {
      const res = await orgApi.update({
        orgName,
        description: editForm.description.trim(),
      });
      toast.success('Organization updated.');
      setOrganization(res.data.data);
      setEditModalOpen(false);
      await refetchUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q)
    );
  }, [members, searchQuery]);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Organization</h1>
            <p className="page-subtitle">Loading workspace details and member directory...</p>
          </div>
        </div>
        <TableSkeleton rows={5} columns={4} />
      </div>
    );
  }

  // No organization yet: polished Create or Join experience
  if (!hasOrg) {
    return (
      <div style={{ maxWidth: '880px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
            }}
          >
            <Building2 size={24} aria-hidden="true" />
          </div>
          <h1 className="page-title">Set up your organization</h1>
          <p className="page-subtitle" style={{ maxWidth: 480, margin: '0.4rem auto 0' }}>
            Create a new DevCollab workspace for your team or join an existing organization using an invite code.
          </p>
        </div>

        <div className="grid-dashboard-secondary" style={{ alignItems: 'start' }}>
          <section className="card card-padded">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.35rem' }}>
              <Building2 size={18} color="var(--primary)" aria-hidden="true" />
              <h2 className="section-title" style={{ fontSize: '1.05rem' }}>Create workspace</h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Launch a new organization and become its administrator.
            </p>

            <form onSubmit={handleCreateOrg}>
              <div className="form-group">
                <label className="form-label" htmlFor="org-name">
                  Organization name
                </label>
                <input
                  id="org-name"
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Northstar Labs"
                  value={createForm.orgName}
                  onChange={(e) => setCreateForm({ ...createForm, orgName: e.target.value })}
                  minLength={5}
                  maxLength={30}
                />
                <span className="form-hint">5–30 characters</span>
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="org-desc">
                  Description
                </label>
                <textarea
                  id="org-desc"
                  required
                  className="form-textarea"
                  placeholder="Describe your company, team mission, or workspace scope..."
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={createLoading} style={{ width: '100%' }}>
                {createLoading ? 'Creating workspace...' : 'Create Organization'}
              </button>
            </form>
          </section>

          <section className="card card-padded">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.35rem' }}>
              <KeyRound size={18} color="var(--primary)" aria-hidden="true" />
              <h2 className="section-title" style={{ fontSize: '1.05rem' }}>Join workspace</h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Have an invite code from your organization admin? Enter it below.
            </p>

            <form onSubmit={handleJoinOrg}>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="org-invite-code">
                  Organization invite code
                </label>
                <input
                  id="org-invite-code"
                  type="text"
                  required
                  className="form-input text-mono"
                  style={{ letterSpacing: '0.1em', textTransform: 'uppercase' }}
                  placeholder="A1B2C3D4"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  autoComplete="off"
                />
                <span className="form-hint">8-character code shared by your admin</span>
              </div>

              <button type="submit" className="btn btn-secondary" disabled={joinLoading} style={{ width: '100%' }}>
                {joinLoading ? 'Joining...' : 'Join Organization'}
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Unable to load organization" message={error} onRetry={loadOrgData} />;
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Organization</h1>
          <p className="page-subtitle">
            Workspace profile, invite code, and member directory.
          </p>
        </div>

        {isAdmin && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditModalOpen(true)}>
            <Edit2 size={14} aria-hidden="true" /> Edit Details
          </button>
        )}
      </div>

      {/* Organization Profile Card */}
      <section className="card card-padded" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: '1 1 320px', minWidth: 0 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--primary-soft)',
                border: '1px solid var(--primary-border)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Building2 size={24} aria-hidden="true" />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {organization?.orgName}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginTop: '0.35rem', maxWidth: 680 }}>
                {organization?.description}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                <span>
                  Owner: <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{organization?.createdBy?.name || 'Admin'}</strong>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Users size={13} aria-hidden="true" /> {members.length} member{members.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>

          {isAdmin && organization?.inviteCode && (
            <div
              style={{
                padding: '0.875rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-app)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
                minWidth: 210,
              }}
            >
              <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                Invite Code
              </span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <span className="text-mono" style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-primary)' }}>
                  {organization.inviteCode}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyInviteCode}
                  aria-label="Copy invite code"
                  style={{ padding: '0.3rem 0.6rem' }}
                >
                  {copiedCode ? <Check size={14} color="var(--success)" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
                Share with members to join
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Pending Leave Requests (Admin Only) */}
      {isAdmin && leaveRequests.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <div style={{ marginBottom: '0.875rem' }}>
            <h2 className="section-title">Pending Leave Requests</h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Approving removes the member from this organization and cleans up their memberships.
            </p>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Requested</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaveRequests.map((request) => (
                  <tr key={request._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <Avatar name={request.userId?.name} src={request.userId?.profilePicture} size={32} />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{request.userId?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{request.userId?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatFullDate(request.createdAt)}</td>
                    <td>
                      <span className="badge badge-warning">
                        <Clock size={12} aria-hidden="true" /> Pending
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleReviewLeave(request._id, 'approve')}
                          disabled={reviewingRequest === request._id}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleReviewLeave(request._id, 'reject')}
                          disabled={reviewingRequest === request._id}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Members Directory */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.875rem' }}>
          <div>
            <h2 className="section-title">Member Directory</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
              {members.length} member{members.length === 1 ? '' : 's'} in this organization
            </p>
          </div>

          <div style={{ position: 'relative', width: '100%', maxWidth: 260 }}>
            <Search
              size={14}
              color="var(--text-subtle)"
              aria-hidden="true"
              style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="search"
              placeholder="Search members..."
              aria-label="Search organization members"
              className="form-input"
              style={{ paddingLeft: '2.1rem', paddingTop: '0.4rem', paddingBottom: '0.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No members match your search.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const isCurrent = member._id === user?.id;
                  return (
                    <tr key={member._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <Avatar name={member.name} src={member.profilePicture} size={32} />
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            {member.name}
                            {isCurrent && (
                              <span style={{ color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 500, marginLeft: '0.35rem' }}>
                                (You)
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td>{member.email}</td>
                      <td>
                        <RoleBadge role={member.role} />
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatFullDate(member.createdAt)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Member Leave Organization Card */}
      {!isAdmin && (
        <section
          className="card"
          style={{
            marginTop: '1.75rem',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Leave this organization
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: '0.2rem' }}>
              An administrator must approve your leave request before you can join another workspace.
            </p>
            {myLeaveRequest && (
              <div style={{ marginTop: '0.5rem' }}>
                <span
                  className={`badge ${
                    myLeaveRequest.status === 'rejected'
                      ? 'badge-danger'
                      : myLeaveRequest.status === 'approved'
                      ? 'badge-success'
                      : 'badge-warning'
                  }`}
                >
                  Request status: {myLeaveRequest.status}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => setConfirmLeaveOpen(true)}
            disabled={leaveLoading || myLeaveRequest?.status === 'pending'}
          >
            <LogOut size={14} aria-hidden="true" />
            <span>
              {myLeaveRequest?.status === 'pending' ? 'Request pending' : 'Request to leave'}
            </span>
          </button>
        </section>
      )}

      {/* Edit Organization Modal */}
      {editModalOpen && (
        <Modal
          title="Edit organization details"
          onClose={() => setEditModalOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditModalOpen(false)} disabled={editLoading}>
                Cancel
              </button>
              <button type="submit" form="edit-org-form" className="btn btn-primary" disabled={editLoading}>
                {editLoading ? 'Saving...' : 'Save changes'}
              </button>
            </>
          }
        >
          <form id="edit-org-form" onSubmit={handleUpdateOrg}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-org-name">
                Organization name
              </label>
              <input
                id="edit-org-name"
                type="text"
                required
                className="form-input"
                value={editForm.orgName}
                onChange={(e) => setEditForm({ ...editForm, orgName: e.target.value })}
                minLength={5}
                maxLength={30}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="edit-org-desc">
                Description
              </label>
              <textarea
                id="edit-org-desc"
                required
                className="form-textarea"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Leave Confirm Dialog */}
      {confirmLeaveOpen && (
        <ConfirmDialog
          title="Request to leave organization"
          message="Your administrator will review this request. Once approved, you will be detached from this organization and its teams, projects, and tasks."
          confirmLabel="Send request"
          onConfirm={handleRequestLeave}
          onCancel={() => setConfirmLeaveOpen(false)}
          loading={leaveLoading}
        />
      )}
    </div>
  );
}
