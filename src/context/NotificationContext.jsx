import { createContext, useContext, useState, useEffect } from 'react';
import { SAMPLE_NOTIFICATIONS } from '../data/dummyData';
import { storage, generateId } from '../utils/storage';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const stored = storage.get('notifications') || SAMPLE_NOTIFICATIONS;
    setNotifications(stored);
    if (!storage.get('notifications')) storage.set('notifications', stored);
  }, []);

  const save = (data) => { setNotifications(data); storage.set('notifications', data); };

  const sendNotification = (data) => {
    const notif = {
      ...data,
      id: generateId('notif'),
      createdAt: new Date().toISOString(),
      read: false,
    };
    save([notif, ...notifications]);
    return notif;
  };

  const markRead = (id) => {
    save(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    save(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    save(notifications.filter(n => n.id !== id));
  };

  const getUnreadCount = (role = 'user') => {
    return notifications.filter(
      n => !n.read && (n.targetRole === 'all' || n.targetRole === role)
    ).length;
  };

  const getUserNotifications = (role = 'user') =>
    notifications.filter(n => n.targetRole === 'all' || n.targetRole === role);

  return (
    <NotificationContext.Provider value={{
      notifications,
      sendNotification, markRead, markAllRead, deleteNotification,
      getUnreadCount, getUserNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotification = () => useContext(NotificationContext);
