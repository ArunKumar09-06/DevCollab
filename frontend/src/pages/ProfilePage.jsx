import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Mail,
  Shield,
  Building2,
  Camera,
  LogOut,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { RoleBadge } from '../components/StatusBadge';

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB.');
      e.target.value = '';
      return;
    }

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG, or WEBP images are supported.');
      e.target.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreviewSrc(previewUrl);

    const formData = new FormData();
    formData.append('profilePicture', file);

    setUploading(true);
    try {
      const res = await authApi.updateProfilePicture(formData);
      toast.success('Profile picture updated.');
      updateUser(res.data.data);
      setPreviewSrc(null);
    } catch (err) {
      toast.error(err.message);
      setPreviewSrc(null);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const org = user?.organizationId;
  const orgName = typeof org === 'object' && org !== null ? org.orgName : null;
  const orgDesc = typeof org === 'object' && org !== null ? org.description : null;

  return (
    <div style={{ maxWidth: '720px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">
            Manage your avatar, account information, and workspace role.
          </p>
        </div>
      </div>

      {/* Avatar & Identity Card */}
      <section className="card card-padded" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ position: 'relative' }}>
              <Avatar
                name={user?.name || ''}
                src={previewSrc || user?.profilePicture}
                size={76}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label="Change profile picture"
                title="Change profile picture"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                  border: '2px solid var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <Camera size={13} aria-hidden="true" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </div>

            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {user?.name}
              </h2>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                {user?.email}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                <RoleBadge role={user?.role} />
                {uploading && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 500 }}>
                    Uploading photo...
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <Upload size={14} aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Upload photo'}</span>
          </button>
        </div>

        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          Accepted formats: JPEG, PNG, or WEBP (maximum 5 MB).
        </p>

        {/* Account Details Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
          }}
        >
          <div style={{ padding: '0.875rem 1rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-app)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              <User size={13} aria-hidden="true" /> Full name
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.3rem' }}>
              {user?.name}
            </div>
          </div>

          <div style={{ padding: '0.875rem 1rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-app)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              <Mail size={13} aria-hidden="true" /> Email address
            </div>
            <div className="truncate" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.3rem' }}>
              {user?.email}
            </div>
          </div>

          <div style={{ padding: '0.875rem 1rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-app)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              <Shield size={13} aria-hidden="true" /> Workspace role
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.3rem', textTransform: 'capitalize' }}>
              {user?.role === 'admin' ? 'Organization Admin' : 'Team Member'}
            </div>
          </div>

          <div style={{ padding: '0.875rem 1rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-app)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              <Building2 size={13} aria-hidden="true" /> Organization
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.3rem' }}>
              {orgName ? (
                <Link to="/organization" style={{ color: 'var(--primary)' }}>
                  {orgName}
                </Link>
              ) : (
                <Link to="/organization" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  Not joined yet
                </Link>
              )}
            </div>
            {orgDesc && (
              <div className="truncate" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                {orgDesc}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Security & Session Card */}
      <section
        className="card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
            <CheckCircle2 size={16} color="var(--success)" aria-hidden="true" />
            <span>Active Session</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: '0.2rem' }}>
            You are signed in with a secure HTTP-only cookie session.
          </p>
        </div>

        <button type="button" className="btn btn-danger-outline btn-sm" onClick={handleLogout}>
          <LogOut size={15} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
