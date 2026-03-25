import React, { useState, useEffect } from 'react';
import { notificationService } from '../../services/api';

const NotificationsTab = ({ onCountUpdate }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await notificationService.getMesNotifications();
      setNotifications(res.data.data);
    } catch (err) { console.error(err); }
  };

  const markRead = async (id) => {
    try {
      await notificationService.marquerCommeLue(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, lue: true } : n));
      if (onCountUpdate) onCountUpdate();
    } catch (err) { console.error(err); }
  };

  const unreadCount = notifications.filter(n => !n.lue).length;

  return (
    <div className="content fade-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div className="section-title">Notifications</div>
        {unreadCount > 0 && <span className="badge badge-warning">{unreadCount} non lues</span>}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔔</div><div className="empty-text">Aucune notification</div></div>
      ) : notifications.map((n, i) => (
        <div key={n._id} onClick={() => !n.lue && markRead(n._id)} className="fade-up" style={{
          display: 'flex', gap: 12, padding: 16,
          background: 'var(--card)', borderRadius: 14, marginBottom: 10,
          border: `1px solid var(--border)`, borderLeft: !n.lue ? '3px solid var(--accent)' : '1px solid var(--border)',
          cursor: !n.lue ? 'pointer' : 'default', animationDelay: `${i * 0.05}s`,
          ...(! n.lue && { background: 'rgba(226,176,74,0.04)' }),
        }}>
          <div style={{
            width: 10, height: 10, borderRadius: '50%', flexShrink: 0, marginTop: 4,
            background: n.lue ? 'var(--text-dim)' : 'var(--accent)',
            opacity: n.lue ? 0.3 : 1,
          }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 4 }}>{n.message}</div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{new Date(n.dateEnvoi).toLocaleString('fr-FR')}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationsTab;
