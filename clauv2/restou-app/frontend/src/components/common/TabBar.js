import React from 'react';
import { FiHome, FiGrid, FiCalendar, FiBell, FiUser } from 'react-icons/fi';

const tabs = [
  { id: 'home', icon: FiHome, label: 'Accueil' },
  { id: 'restaurants', icon: FiGrid, label: 'Restos' },
  { id: 'reservations', icon: FiCalendar, label: 'Réservations' },
  { id: 'notifications', icon: FiBell, label: 'Notifs' },
  { id: 'profile', icon: FiUser, label: 'Profil' },
];

const TabBar = ({ activeTab, onTabChange, unreadCount = 0 }) => {
  return (
    <div className="tab-bar">
      {tabs.map((tab) => {
        const IconComp = tab.icon;
        const isActive = activeTab === tab.id || (tab.id === 'restaurants' && activeTab === 'restaurant-detail');
        return (
          <button key={tab.id} className={`tab-item ${isActive ? 'active' : ''}`} onClick={() => onTabChange(tab.id)}>
            <IconComp size={20} />
            {tab.label}
            {tab.id === 'notifications' && unreadCount > 0 && (
              <span className="tab-badge">{unreadCount}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default TabBar;
