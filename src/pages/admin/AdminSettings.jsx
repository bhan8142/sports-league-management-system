import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FaSave, FaUser, FaLock, FaCog, FaPalette } from 'react-icons/fa';

export default function AdminSettings() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [pwError, setPwError] = useState('');

  const tabs = [
    { id: 'profile', label: 'Admin Profile', icon: <FaUser /> },
    { id: 'password', label: 'Change Password', icon: <FaLock /> },
    { id: 'website', label: 'Website Settings', icon: <FaCog /> },
  ];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profile.name.trim()) { toast.error('Name is required'); return; }
    updateProfile({ name: profile.name, email: profile.email });
    toast.success('Profile updated!');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwError('');
    if (passwords.current !== user?.password) { setPwError('Current password is incorrect'); return; }
    if (passwords.newPass.length < 6) { setPwError('New password must be at least 6 characters'); return; }
    if (passwords.newPass !== passwords.confirm) { setPwError('Passwords do not match'); return; }
    updateProfile({ password: passwords.newPass });
    setPasswords({ current: '', newPass: '', confirm: '' });
    toast.success('Password changed successfully!');
  };

  return (
    <AdminLayout title="Settings">
      <div className="page-header">
        <div>
          <h2 className="section-title">Settings</h2>
          <p className="section-subtitle">Manage your account and application settings</p>
        </div>
      </div>

      <div className="row g-4">
        {/* Tabs */}
        <div className="col-lg-3">
          <div className="sp-card" style={{ padding: 12 }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
                  borderRadius: 8, border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: 14, fontWeight: 500, fontFamily: 'var(--font-main)',
                  background: activeTab === tab.id ? 'rgba(14,165,233,0.1)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--accent-blue)' : 'var(--text-secondary)',
                  borderLeft: activeTab === tab.id ? '3px solid var(--accent-blue)' : '3px solid transparent',
                  marginBottom: 4,
                }}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="col-lg-9">
          {activeTab === 'profile' && (
            <div className="sp-card" style={{ padding: 28 }}>
              <h5 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Admin Profile</h5>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, padding: '20px', background: 'var(--secondary)', borderRadius: 12 }}>
                <img src={user?.avatar} alt={user?.name} style={{ width: 80, height: 80, borderRadius: '50%', border: '3px solid var(--accent-blue)' }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>{user?.name}</div>
                  <div style={{ color: 'var(--accent-blue)', fontSize: 13 }}>Administrator</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Joined: {user?.joinDate}</div>
                </div>
              </div>
              <form onSubmit={handleSaveProfile}>
                <div className="row g-3">
                  <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Full Name</label><input className="sp-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} /></div></div>
                  <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Email</label><input className="sp-input" type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} /></div></div>
                  <div className="col-12">
                    <div style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
                      🛡️ Your role is <strong style={{ color: 'var(--accent-blue)' }}>Administrator</strong>. You have full access to all management features.
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn-sport btn-sport-primary" style={{ marginTop: 20 }}><FaSave /> Save Changes</button>
              </form>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="sp-card" style={{ padding: 28 }}>
              <h5 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Change Password</h5>
              <form onSubmit={handleChangePassword}>
                <div style={{ maxWidth: 400 }}>
                  <div className="sp-form-group">
                    <label className="sp-label">Current Password</label>
                    <input className="sp-input" type="password" value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} placeholder="Current password" />
                  </div>
                  <div className="sp-form-group">
                    <label className="sp-label">New Password</label>
                    <input className="sp-input" type="password" value={passwords.newPass} onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))} placeholder="New password (min 6 chars)" />
                  </div>
                  <div className="sp-form-group">
                    <label className="sp-label">Confirm New Password</label>
                    <input className="sp-input" type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} placeholder="Confirm new password" />
                  </div>
                  {pwError && <div className="sp-form-error" style={{ marginBottom: 12 }}>{pwError}</div>}
                  <div style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
                    ⚠️ Demo note: Password changes are stored in LocalStorage only.
                  </div>
                  <button type="submit" className="btn-sport btn-sport-primary"><FaLock /> Change Password</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'website' && (
            <div className="sp-card" style={{ padding: 28 }}>
              <h5 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Website Settings</h5>
              <div className="row g-3">
                <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Platform Name</label><input className="sp-input" defaultValue="SportsPro" /></div></div>
                <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Default Sport</label><input className="sp-input" defaultValue="Football" /></div></div>
                <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Contact Email</label><input className="sp-input" type="email" defaultValue="contact@sportspro.com" /></div></div>
                <div className="col-md-6"><div className="sp-form-group"><label className="sp-label">Theme Mode</label><select className="sp-input"><option>Dark (Default)</option><option>Dark Blue</option></select></div></div>
                <div className="col-12">
                  <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
                    ✅ This is a frontend-only demo application. Settings are for display purposes.
                  </div>
                </div>
              </div>
              <button className="btn-sport btn-sport-primary" style={{ marginTop: 20 }} onClick={() => toast.success('Settings saved!')}><FaSave /> Save Settings</button>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
