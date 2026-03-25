import React, { useState, useEffect } from 'react';
import { FiClock } from 'react-icons/fi';
import { restaurantService } from '../../services/api';

const RestaurantsTab = ({ onSelectRestaurant }) => {
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    restaurantService.getAll().then(res => setRestaurants(res.data.data)).catch(console.error);
  }, []);

  return (
    <div className="content fade-up">
      <div className="section-title">Restaurants</div>
      {restaurants.map((r, i) => (
        <div key={r._id} className="slide-right" style={{
          display: 'flex', gap: 16, alignItems: 'center', padding: 16,
          background: 'var(--card)', borderRadius: 16, border: '1px solid var(--border)',
          marginBottom: 12, cursor: 'pointer', animationDelay: `${i * 0.08}s`,
        }} onClick={() => onSelectRestaurant(r)}>
          <div style={{
            fontSize: 36, width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--accent-dim)', borderRadius: 14, flexShrink: 0,
          }}>
            {r.image || '🍽️'}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{r.nom}</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 6 }}>{r.adresse}</div>
            <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-dim)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><FiClock size={12} /> {r.horairesOuverture}</span>
              <span style={{ color: r.estOuvert ? 'var(--success)' : 'var(--danger)' }}>
                {r.estOuvert ? '● Ouvert' : '● Fermé'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RestaurantsTab;
