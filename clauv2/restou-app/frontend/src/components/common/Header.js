import React from 'react';
import { FiBell, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Header = ({ onNotifClick, onProfileClick, unreadCount = 0 }) => {
  const { isAdmin, deconnexion } = useAuth();

  return (
    <div className="header">
      <div className="header-title">
        Resto<span>U</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {!isAdmin && (
          <button onClick={onNotifClick} style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', color: 'var(--text)' }}>
            <FiBell size={20} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                width: 16, height: 16, background: 'var(--danger)', borderRadius: '50%',
                fontSize: 9, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700,
              }}>
                {unreadCount}
              </span>
            )}
          </button>
        )}
        <button onClick={isAdmin ? deconnexion : onProfileClick}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)' }}>
          <FiUser size={20} />
        </button>
      </div>
    </div>
  );
};

export default Header;
