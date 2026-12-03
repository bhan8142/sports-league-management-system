import React, { useState, useMemo } from 'react';
import {
  FaUser, FaEnvelope, FaPhone, FaEdit, FaSave, FaTimes,
  FaShieldAlt, FaHeart, FaTrophy, FaTicketAlt, FaLock,
  FaEye, FaEyeSlash, FaCamera, FaCheckCircle,
  FaFutbol, FaCalendarAlt, FaTrash
} from 'react-icons/fa';
import UserLayout from '../../layouts/UserLayout';
import { useAuth } from '../../context/AuthContext';
import { useLeague } from '../../context/LeagueContext';
import { useTicket } from '../../context/TicketContext';
import { useToast } from '../../context/ToastContext';

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function StatCard({ icon, label, value, color }) {
  return (
    <div
      className="card p-3 text-center"
      style={{ background: '#1e293b', border: `1px solid ${color}44`, borderRadius: 12, flex: 1 }}
    >
      <div style={{ color, fontSize: 22, marginBottom: 4 }}>{icon}</div>
      <div style={{ color: '#fff', fontWeight: 700, fontSize: 24 }}>{value}</div>
      <div style={{ color: '#64748b', fontSize: 12 }}>{label}</div>
    </div>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <div className="card mb-4" style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14 }}>
      <div
        className="card-header d-flex align-items-center gap-2"
        style={{ background: '#0f172a', border: 'none', borderBottom: '1px solid #334155', borderRadius: '14px 14px 0 0', padding: '14px 20px' }}
      >
        <span style={{ color: '#0ea5e9' }}>{icon}</span>
        <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 15 }}>{title}</span>
      </div>
      <div className="card-body p-4">{children}</div>
    </div>
  );
}

export default function UserProfile() {
  const { user, updateProfile } = useAuth();
  const { leagues, teams } = useLeague();
  const { getUserTickets } = useTicket();
  const toast = useToast();

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  const [savingPw, setSavingPw] = useState(false);

  // Favorites
  const favoriteTeamIds = user?.favoriteTeams || [];
  const favoriteLeagueIds = user?.favoriteLeagues || [];

  const favoriteTeams = useMemo(
    () => (teams || []).filter(t => favoriteTeamIds.includes(t.id)),
    [teams, favoriteTeamIds]
  );
  const favoriteLeagues = useMemo(
    () => (leagues || []).filter(l => favoriteLeagueIds.includes(l.id)),
    [leagues, favoriteLeagueIds]
  );

  // Ticket stats
  const userTickets = useMemo(() => {
    if (!user?.id || typeof getUserTickets !== 'function') return [];
    return getUserTickets(user.id) || [];
  }, [getUserTickets, user]);

  const ticketStats = useMemo(() => ({
    total: userTickets.length,
    approved: userTickets.filter(t => t.status === 'Approved').length,
    pending: userTickets.filter(t => t.status === 'Pending').length,
    cancelled: userTickets.filter(t => t.status === 'Cancelled').length,
  }), [userTickets]);

  const handleProfileChange = (e) => {
    setProfileForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfile({ ...user, ...profileForm });
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setProfileForm({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '', avatar: user?.avatar || '' });
    setEditing(false);
  };

  const handleRemoveTeam = (teamId) => {
    const updated = favoriteTeamIds.filter(id => id !== teamId);
    updateProfile({ ...user, favoriteTeams: updated });
    toast.info('Team removed from favorites.');
  };

  const handleRemoveLeague = (leagueId) => {
    const updated = favoriteLeagueIds.filter(id => id !== leagueId);
    updateProfile({ ...user, favoriteLeagues: updated });
    toast.info('League removed from favorites.');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwForm.current) { toast.error('Enter your current password.'); return; }
    if (pwForm.newPw.length < 6) { toast.error('New password must be at least 6 characters.'); return; }
    if (pwForm.newPw !== pwForm.confirm) { toast.error('New passwords do not match.'); return; }
    setSavingPw(true);
    setTimeout(() => {
      toast.success('Password changed successfully!');
      setPwForm({ current: '', newPw: '', confirm: '' });
      setSavingPw(false);
    }, 800);
  };

  const togglePwVisibility = (field) => {
    setShowPw(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const avatarUrl = user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'User')}&backgroundColor=0ea5e9`;

  return (
    <UserLayout>
      <div className="container py-4" style={{ maxWidth: 1100 }}>
        {/* Profile Header */}
        <div
          className="card mb-4 p-4"
          style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid #334155',
            borderRadius: 16,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute', top: 0, right: 0, width: 300, height: '100%',
              background: 'radial-gradient(circle at 80% 50%, #0ea5e911 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
          <div className="d-flex align-items-center gap-4 flex-wrap">
            <div style={{ position: 'relative' }}>
              <img
                src={avatarUrl}
                alt={user?.name}
                style={{
                  width: 96, height: 96, borderRadius: '50%', objectFit: 'cover',
                  border: '3px solid #0ea5e9', background: '#0f172a',
                }}
              />
              <button
                className="btn btn-sm"
                style={{
                  position: 'absolute', bottom: 2, right: 2,
                  background: '#0ea5e9', border: 'none', borderRadius: '50%',
                  width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 12,
                }}
                title="Change avatar"
                onClick={() => setEditing(true)}
              >
                <FaCamera />
              </button>
            </div>
            <div style={{ flex: 1 }}>
              <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                <h3 style={{ color: '#fff', fontWeight: 700, margin: 0 }}>{user?.name || 'User'}</h3>
                <span
                  className="badge"
                  style={{ background: '#f9731622', color: '#f97316', fontSize: 12, padding: '4px 10px', borderRadius: 20 }}
                >
                  {user?.role || 'Fan'}
                </span>
              </div>
              <div className="d-flex flex-wrap gap-3 mb-2">
                <span style={{ color: '#94a3b8', fontSize: 14 }}>
                  <FaEnvelope className="me-1" style={{ color: '#0ea5e9' }} />
                  {user?.email}
                </span>
                {user?.phone && (
                  <span style={{ color: '#94a3b8', fontSize: 14 }}>
                    <FaPhone className="me-1" style={{ color: '#22c55e' }} />
                    {user.phone}
                  </span>
                )}
                <span style={{ color: '#94a3b8', fontSize: 14 }}>
                  <FaCalendarAlt className="me-1" style={{ color: '#a855f7' }} />
                  Member since {formatDate(user?.createdAt || user?.memberSince)}
                </span>
              </div>
              {user?.bio && (
                <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>{user.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="row g-4">
          {/* Left column */}
          <div className="col-lg-7">
            {/* Edit Profile */}
            <SectionCard title="Profile Information" icon={<FaUser />}>
              {!editing ? (
                <div>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div style={{ color: '#64748b', fontSize: 12, marginBottom: 2 }}>Full Name</div>
                      <div style={{ color: '#e2e8f0', fontWeight: 500 }}>{user?.name || 'â€”'}</div>
                    </div>
                    <div className="col-md-6">
                      <div style={{ color: '#64748b', fontSize: 12, marginBottom: 2 }}>Email</div>
                      <div style={{ color: '#e2e8f0', fontWeight: 500 }}>{user?.email || 'â€”'}</div>
                    </div>
                    <div className="col-md-6">
                      <div style={{ color: '#64748b', fontSize: 12, marginBottom: 2 }}>Phone</div>
                      <div style={{ color: '#e2e8f0', fontWeight: 500 }}>{user?.phone || 'â€”'}</div>
                    </div>
                    <div className="col-md-6">
                      <div style={{ color: '#64748b', fontSize: 12, marginBottom: 2 }}>Role</div>
                      <div style={{ color: '#f97316', fontWeight: 500 }}>{user?.role || 'Fan'}</div>
                    </div>
                    {user?.bio && (
                      <div className="col-12">
                        <div style={{ color: '#64748b', fontSize: 12, marginBottom: 2 }}>Bio</div>
                        <div style={{ color: '#94a3b8', fontSize: 14 }}>{user.bio}</div>
                      </div>
                    )}
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>
                    <FaEdit className="me-1" /> Edit Profile
                  </button>
                </div>
              ) : (
                <div>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>Phone</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={profileForm.phone}
                        onChange={handleProfileChange}
                        placeholder="+1 (555) 000-0000"
                        style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>Bio</label>
                      <textarea
                        className="form-control"
                        name="bio"
                        value={profileForm.bio}
                        onChange={handleProfileChange}
                        rows={2}
                        placeholder="Tell us about yourself..."
                        style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', resize: 'vertical' }}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>Avatar URL</label>
                      <input
                        type="url"
                        className="form-control"
                        name="avatar"
                        value={profileForm.avatar}
                        onChange={handleProfileChange}
                        placeholder="https://example.com/avatar.jpg"
                        style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
                      />
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-success btn-sm"
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                    >
                      {savingProfile
                        ? <><span className="spinner-border spinner-border-sm me-1" />Saving...</>
                        : <><FaSave className="me-1" />Save Changes</>
                      }
                    </button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={handleCancelEdit}>
                      <FaTimes className="me-1" /> Cancel
                    </button>
                  </div>
                </div>
              )}
            </SectionCard>

            {/* Change Password */}
            <SectionCard title="Change Password" icon={<FaLock />}>
              <form onSubmit={handleChangePassword}>
                <div className="d-flex flex-column gap-3">
                  {[
                    { field: 'current', label: 'Current Password', key: 'current' },
                    { field: 'newPw', label: 'New Password', key: 'newPw' },
                    { field: 'confirm', label: 'Confirm New Password', key: 'confirm' },
                  ].map(({ field, label, key }) => (
                    <div key={field}>
                      <label className="form-label" style={{ color: '#94a3b8', fontSize: 13 }}>{label}</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPw[key] ? 'text' : 'password'}
                          className="form-control"
                          value={pwForm[key]}
                          onChange={e => setPwForm(prev => ({ ...prev, [key]: e.target.value }))}
                          style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', paddingRight: 42 }}
                          placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                        />
                        <button
                          type="button"
                          style={{
                            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                            background: 'none', border: 'none', color: '#64748b', padding: 0, cursor: 'pointer',
                          }}
                          onClick={() => togglePwVisibility(key)}
                        >
                          {showPw[key] ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm mt-3"
                  disabled={savingPw}
                >
                  {savingPw
                    ? <><span className="spinner-border spinner-border-sm me-1" />Updating...</>
                    : <><FaCheckCircle className="me-1" />Update Password</>
                  }
                </button>
              </form>
            </SectionCard>
          </div>

          {/* Right column */}
          <div className="col-lg-5">
            {/* Booking stats */}
            <SectionCard title="Booking History" icon={<FaTicketAlt />}>
              <div className="d-flex gap-2 flex-wrap">
                <StatCard icon={<FaTicketAlt />} label="Total" value={ticketStats.total} color="#0ea5e9" />
                <StatCard icon={<FaCheckCircle />} label="Approved" value={ticketStats.approved} color="#22c55e" />
                <StatCard icon={<FaShieldAlt />} label="Pending" value={ticketStats.pending} color="#f59e0b" />
              </div>
            </SectionCard>

            {/* Favorite Teams */}
            <SectionCard title="Favorite Teams" icon={<FaHeart />}>
              {favoriteTeams.length === 0 ? (
                <div className="text-center py-3">
                  <FaFutbol style={{ fontSize: 36, color: '#334155' }} />
                  <p style={{ color: '#64748b', fontSize: 13, marginTop: 8, marginBottom: 0 }}>No favorite teams yet.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {favoriteTeams.map(team => (
                    <div
                      key={team.id}
                      className="d-flex align-items-center justify-content-between p-2 rounded"
                      style={{ background: '#0f172a', border: '1px solid #334155' }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={team.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(team.name)}`}
                          alt={team.name}
                          style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', background: '#1e293b' }}
                        />
                        <div>
                          <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>{team.name}</div>
                          <div style={{ color: '#64748b', fontSize: 11 }}>{team.city}</div>
                        </div>
                      </div>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'transparent', color: '#ef4444', border: 'none', padding: '2px 6px' }}
                        onClick={() => handleRemoveTeam(team.id)}
                        title="Remove from favorites"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            {/* Favorite Leagues */}
            <SectionCard title="Favorite Leagues" icon={<FaTrophy />}>
              {favoriteLeagues.length === 0 ? (
                <div className="text-center py-3">
                  <FaTrophy style={{ fontSize: 36, color: '#334155' }} />
                  <p style={{ color: '#64748b', fontSize: 13, marginTop: 8, marginBottom: 0 }}>No favorite leagues yet.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {favoriteLeagues.map(league => (
                    <div
                      key={league.id}
                      className="d-flex align-items-center justify-content-between p-2 rounded"
                      style={{ background: '#0f172a', border: '1px solid #334155' }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={league.logo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(league.name)}`}
                          alt={league.name}
                          style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', background: '#1e293b' }}
                        />
                        <div>
                          <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>{league.name}</div>
                          <div style={{ color: '#64748b', fontSize: 11 }}>
                            {league.sport} Â· {league.status}
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'transparent', color: '#ef4444', border: 'none', padding: '2px 6px' }}
                        onClick={() => handleRemoveLeague(league.id)}
                        title="Remove from favorites"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}

