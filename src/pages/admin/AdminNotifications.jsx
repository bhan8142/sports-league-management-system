import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { useNotification } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { FaBell, FaPlus, FaTrash, FaCheckDouble } from 'react-icons/fa';

const TYPES = [
  { value: 'announcement', label: '📢 Announcement' },
  { value: 'match_start', label: '⚽ Match Starting' },
  { value: 'live_score', label: '📡 Live Score Update' },
  { value: 'match_result', label: '🏆 Match Result' },
  { value: 'ticket_booking', label: '🎫 Ticket Update' },
];

export default function AdminNotifications() {
  const { notifications, sendNotification, markAllRead, deleteNotification } = useNotification();
  const toast = useToast();
  const [form, setForm] = useState({ type: 'announcement', title: '', message: '', targetRole: 'all' });
  const [errors, setErrors] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const setField = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.message.trim()) e.message = 'Message is required';
    return e;
  };

  const handleSend = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    sendNotification(form);
    toast.success('Notification sent to all users!');
    setForm({ type: 'announcement', title: '', message: '', targetRole: 'all' });
  };

  const notifTypeIcon = { announcement: '📢', match_start: '⚽', live_score: '📡', match_result: '🏆', ticket_booking: '🎫' };

  const sortedNotifs = [...notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <AdminLayout title="Notifications">
      <div className="page-header">
        <div>
          <h2 className="section-title">Notifications</h2>
          <p className="section-subtitle">Send notifications to users and view history</p>
        </div>
        <button className="btn-sport btn-sport-outline" onClick={() => { markAllRead(); toast.success('All marked as read'); }}>
          <FaCheckDouble /> Mark All Read
        </button>
      </div>

      <div className="row g-4">
        {/* Send Form */}
        <div className="col-lg-5">
          <div className="sp-card" style={{ padding: 24 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Send Notification</h6>
            <form onSubmit={handleSend}>
              <div className="sp-form-group">
                <label className="sp-label">Notification Type</label>
                <select className="sp-input" value={form.type} onChange={e => setField('type', e.target.value)}>
                  {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="sp-form-group">
                <label className="sp-label">Target Audience</label>
                <select className="sp-input" value={form.targetRole} onChange={e => setField('targetRole', e.target.value)}>
                  <option value="all">All Users</option>
                  <option value="user">Users (Fans) Only</option>
                </select>
              </div>
              <div className="sp-form-group">
                <label className="sp-label">Title *</label>
                <input className="sp-input" value={form.title} onChange={e => setField('title', e.target.value)} placeholder="Notification title..." />
                {errors.title && <div className="sp-form-error">{errors.title}</div>}
              </div>
              <div className="sp-form-group">
                <label className="sp-label">Message *</label>
                <textarea className="sp-input" rows={4} value={form.message} onChange={e => setField('message', e.target.value)} placeholder="Notification message..." />
                {errors.message && <div className="sp-form-error">{errors.message}</div>}
              </div>
              <button type="submit" className="btn-sport btn-sport-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <FaBell /> Send Notification
              </button>
            </form>
          </div>
        </div>

        {/* History */}
        <div className="col-lg-7">
          <div className="sp-card" style={{ padding: 24 }}>
            <h6 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
              Notification History <span style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-main)', fontWeight: 400 }}>({notifications.length} total)</span>
            </h6>
            {sortedNotifs.length === 0 ? (
              <EmptyState icon="🔔" title="No notifications" text="Sent notifications will appear here." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 600, overflowY: 'auto' }}>
                {sortedNotifs.map(n => (
                  <div key={n.id} style={{
                    padding: 14, borderRadius: 10, background: n.read ? 'var(--secondary)' : 'rgba(14,165,233,0.08)',
                    border: `1px solid ${n.read ? 'var(--card-border)' : 'rgba(14,165,233,0.3)'}`,
                    display: 'flex', alignItems: 'flex-start', gap: 12
                  }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>{notifTypeIcon[n.type] || '🔔'}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{n.title}</span>
                        {!n.read && <span style={{ fontSize: 9, background: 'var(--accent-blue)', color: '#fff', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>NEW</span>}
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>{n.message}</p>
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                        <span>Target: <strong style={{ color: 'var(--accent-blue)' }}>{n.targetRole}</strong></span>
                        <span>•</span>
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <button className="btn-sport-icon" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)' }} onClick={() => { setToDelete(n.id); setShowConfirm(true); }}>
                      <FaTrash size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog show={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => { deleteNotification(toDelete); toast.success('Notification deleted!'); }} message="Delete this notification?" />
    </AdminLayout>
  );
}
