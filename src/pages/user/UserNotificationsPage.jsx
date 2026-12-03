import React, { useState, useMemo, useCallback } from 'react';
import {
  FaBell, FaFutbol, FaTicketAlt, FaTrophy, FaBullhorn,
  FaMedal, FaTrash, FaCheckDouble, FaInbox, FaCircle
} from 'react-icons/fa';
import UserLayout from '../../layouts/UserLayout';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const TYPE_CONFIG = {
  match:        { icon: <FaFutbol />,     color: '#0ea5e9', label: 'Match' },
  ticket:       { icon: <FaTicketAlt />,  color: '#22c55e', label: 'Ticket' },
  league:       { icon: <FaTrophy />,     color: '#f59e0b', label: 'League' },
  announcement: { icon: <FaBullhorn />,   color: '#f97316', label: 'Announcement' },
  result:       { icon: <FaMedal />,      color: '#a855f7', label: 'Result' },
};

function getTypeConfig(type) {
  return TYPE_CONFIG[type?.toLowerCase()] || { icon: <FaBell />, color: '#64748b', label: 'Notification' };
}

function relativeTime(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months > 1 ? 's' : ''} ago`;
}

const FILTERS = ['All', 'Unread', 'Read'];

export default function UserNotificationsPage() {
  const { user } = useAuth();
  const { getUserNotifications, markRead, markAllRead, deleteNotification, getUnreadCount } = useNotification();

  const [activeFilter, setActiveFilter] = useState('All');

  const notifications = useMemo(() => {
    if (!user?.id) return [];
    return getUserNotifications(user.id) || [];
  }, [getUserNotifications, user]);

  const unreadCount = useMemo(() => {
    if (typeof getUnreadCount === 'function') return getUnreadCount(user?.id) || 0;
    return notifications.filter(n => !n.read).length;
  }, [getUnreadCount, notifications, user]);

  const filteredNotifications = useMemo(() => {
    switch (activeFilter) {
      case 'Unread': return notifications.filter(n => !n.read);
      case 'Read':   return notifications.filter(n => n.read);
      default:       return notifications;
    }
  }, [notifications, activeFilter]);

  const handleMarkRead = useCallback((notification) => {
    if (!notification.read && typeof markRead === 'function') {
      markRead(notification.id);
    }
  }, [markRead]);

  const handleMarkAllRead = useCallback(() => {
    if (typeof markAllRead === 'function') {
      markAllRead(user?.id);
    }
  }, [markAllRead, user]);

  const handleDelete = useCallback((e, notifId) => {
    e.stopPropagation();
    if (typeof deleteNotification === 'function') {
      deleteNotification(notifId);
    }
  }, [deleteNotification]);

  return (
    <UserLayout>
      <div className="container py-4" style={{ maxWidth: 760 }}>
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <h2 style={{ color: '#fff', fontWeight: 700, margin: 0 }}>
              <FaBell className="me-2" style={{ color: '#0ea5e9' }} />
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span
                className="badge"
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 13,
                  padding: '4px 10px',
                  borderRadius: 20,
                }}
              >
                {unreadCount} unread
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              className="btn btn-sm"
              style={{ background: '#1e293b', color: '#94a3b8', border: '1px solid #334155' }}
              onClick={handleMarkAllRead}
            >
              <FaCheckDouble className="me-1" /> Mark All as Read
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="d-flex gap-2 mb-4 flex-wrap">
          {FILTERS.map(filter => {
            const count = filter === 'All'
              ? notifications.length
              : filter === 'Unread'
              ? notifications.filter(n => !n.read).length
              : notifications.filter(n => n.read).length;

            return (
              <button
                key={filter}
                className="btn btn-sm"
                style={{
                  background: activeFilter === filter ? '#0ea5e9' : '#1e293b',
                  color: activeFilter === filter ? '#fff' : '#94a3b8',
                  border: activeFilter === filter ? '1px solid #0ea5e9' : '1px solid #334155',
                  borderRadius: 20,
                  padding: '5px 14px',
                  fontWeight: activeFilter === filter ? 600 : 400,
                  transition: 'all 0.2s',
                }}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                <span
                  className="ms-2 badge"
                  style={{
                    background: activeFilter === filter ? '#ffffff33' : '#0f172a',
                    color: '#fff',
                    fontSize: 11,
                    borderRadius: 10,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Notifications list */}
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-5">
            <FaInbox style={{ fontSize: 64, color: '#334155' }} />
            <h5 className="mt-3" style={{ color: '#64748b' }}>
              {activeFilter === 'Unread' ? 'All caught up!' : 'No notifications'}
            </h5>
            <p style={{ color: '#475569', fontSize: 14 }}>
              {activeFilter === 'Unread'
                ? 'You have no unread notifications.'
                : 'Notifications will appear here as activity happens.'}
            </p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {filteredNotifications.map(notif => {
              const cfg = getTypeConfig(notif.type);
              return (
                <div
                  key={notif.id}
                  className="card"
                  style={{
                    background: notif.read ? '#1e293b' : '#1e3a5f',
                    border: `1px solid ${notif.read ? '#334155' : '#0ea5e944'}`,
                    borderRadius: 12,
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                  }}
                  onClick={() => handleMarkRead(notif)}
                >
                  <div className="card-body p-3">
                    <div className="d-flex align-items-start gap-3">
                      {/* Type icon */}
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 10,
                          background: `${cfg.color}22`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: cfg.color,
                          fontSize: 18,
                          flexShrink: 0,
                        }}
                      >
                        {cfg.icon}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="d-flex align-items-start justify-content-between gap-2">
                          <div style={{ flex: 1 }}>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              {!notif.read && (
                                <FaCircle style={{ fontSize: 8, color: '#0ea5e9', flexShrink: 0 }} />
                              )}
                              <span style={{ color: '#fff', fontWeight: notif.read ? 500 : 700, fontSize: 15 }}>
                                {notif.title}
                              </span>
                              <span
                                className="badge"
                                style={{
                                  background: `${cfg.color}22`,
                                  color: cfg.color,
                                  fontSize: 10,
                                  padding: '2px 7px',
                                  borderRadius: 8,
                                }}
                              >
                                {cfg.label}
                              </span>
                            </div>
                            <p style={{ color: '#94a3b8', fontSize: 13, margin: 0, lineHeight: 1.5 }}>
                              {notif.message}
                            </p>
                          </div>
                          {/* Actions */}
                          <div className="d-flex flex-column align-items-end gap-1" style={{ flexShrink: 0 }}>
                            <span style={{ color: '#475569', fontSize: 11, whiteSpace: 'nowrap' }}>
                              {relativeTime(notif.createdAt || notif.timestamp)}
                            </span>
                            <button
                              className="btn btn-sm"
                              style={{
                                background: 'transparent',
                                color: '#475569',
                                border: 'none',
                                padding: '2px 6px',
                                fontSize: 13,
                              }}
                              title="Delete notification"
                              onClick={(e) => handleDelete(e, notif.id)}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  );
}
