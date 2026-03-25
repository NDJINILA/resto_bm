import React, { useState, useEffect } from 'react';
import { FiClock, FiGrid, FiCalendar, FiBell, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { reservationService, restaurantService } from '../../services/api';

const HomeTab = ({ onTabChange, onShowQR }) => {
  const { utilisateur } = useAuth();
  const [todayReservations, setTodayReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [resRes, restoRes] = await Promise.all([
        reservationService.getMesReservations({ dateRepas: new Date().toISOString().split('T')[0] }),
        restaurantService.getAll({ estOuvert: true }),
      ]);
      setTodayReservations(resRes.data.data.filter(r => r.statut !== 'annulée'));
      setRestaurants(restoRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="content fade-up">
      {/* Greeting */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 14, color: 'var(--text-dim)', marginBottom: 4 }}>Bonjour,</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700 }}>
          {utilisateur?.prenom} <span style={{ color: 'var(--accent)' }}>{utilisateur?.nom}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { id: 'restaurants', icon: <FiGrid />, label: 'Restaurants' },
          { id: 'reservations', icon: <FiCalendar />, label: 'Réserver' },
          { id: 'notifications', icon: <FiBell />, label: 'Notifs' },
        ].map((action) => (
          <div key={action.id} onClick={() => onTabChange(action.id)} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '16px 8px',
            background: 'var(--card)', borderRadius: 14, border: '1px solid var(--border)',
            cursor: 'pointer', fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase',
            letterSpacing: 0.5, fontWeight: 500, transition: 'all 0.3s',
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12, background: 'var(--accent-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: 18,
            }}>
              {action.icon}
            </div>
            {action.label}
          </div>
        ))}
      </div>

      {/* Today's Reservations */}
      {todayReservations.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div className="section-label">Aujourd'hui</div>
          {todayReservations.map((res) => (
            <div key={res._id} className="card card-accent fade-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{res.menuId?.typeRepas}</div>
                <span className={`badge ${res.statut === 'confirmée' ? 'badge-success' : 'badge-warning'}`}>{res.statut}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 4 }}>{res.menuId?.restaurantId?.nom}</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiClock size={14} /> {res.creneauHoraire}
              </div>
              {res.statut === 'confirmée' && (
                <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => onShowQR(res._id)}>
                  Voir QR Code
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Open Restaurants */}
      <div className="section-label">Restaurants ouverts</div>
      {restaurants.map((r, i) => (
        <div key={r._id} className="slide-right" style={{
          display: 'flex', gap: 16, alignItems: 'center', padding: 16,
          background: 'var(--card)', borderRadius: 16, border: '1px solid var(--border)',
          marginBottom: 12, cursor: 'pointer', transition: 'all 0.3s', animationDelay: `${i * 0.08}s`,
        }} onClick={() => onTabChange('restaurant-detail', r)}>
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
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><FiUsers size={12} /> {r.capacite}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HomeTab;
