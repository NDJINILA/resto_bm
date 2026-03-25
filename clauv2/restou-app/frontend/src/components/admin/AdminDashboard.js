import React, { useState, useEffect } from 'react';
import { FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { reservationService, restaurantService, utilisateurService } from '../../services/api';

const AdminDashboard = () => {
  const { deconnexion } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [restaurants, setRestaurants] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const [statsRes, restoRes, resRes, usersRes] = await Promise.all([
        reservationService.getStats(),
        restaurantService.getAll(),
        reservationService.getAll(),
        utilisateurService.getAll(),
      ]);
      setStats(statsRes.data.data);
      setRestaurants(restoRes.data.data);
      setReservations(resRes.data.data);
      setUsers(usersRes.data.data);
    } catch (err) { console.error(err); }
  };

  const toggleResto = async (id) => {
    try {
      await restaurantService.toggleOuverture(id);
      loadAll();
    } catch (err) { console.error(err); }
  };

  const tabs = [['dashboard','Stats'],['restaurants','Restos'],['reservations','Réservations'],['users','Utilisateurs']];

  return (
    <div className="content fade-up">
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 14, color: 'var(--text-dim)', marginBottom: 4 }}>Administration</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700 }}>
          Tableau de <span style={{ color: 'var(--accent)' }}>bord</span>
        </div>
      </div>

      <div className="toggle-group">
        {tabs.map(([val, label]) => (
          <button key={val} className={`toggle-btn ${tab === val ? 'active' : ''}`} onClick={() => setTab(val)}>{label}</button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-value">{stats.total || 0}</div><div className="stat-label">Réservations</div></div>
            <div className="stat-card"><div className="stat-value">{stats.confirmees || 0}</div><div className="stat-label">Confirmées</div></div>
            <div className="stat-card"><div className="stat-value">{(stats.revenus || 0).toFixed(1)}</div><div className="stat-label">Revenus DH</div></div>
            <div className="stat-card"><div className="stat-value">{users.filter(u => u.role === 'etudiant').length}</div><div className="stat-label">Étudiants</div></div>
          </div>
          <div className="section-label">Restaurants</div>
          {restaurants.map(r => (
            <div key={r._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r.image} {r.nom}</div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{r.capacite} places</div>
              </div>
              <span className={`badge ${r.estOuvert ? 'badge-success' : 'badge-danger'}`}>{r.estOuvert ? 'Ouvert' : 'Fermé'}</span>
            </div>
          ))}
        </>
      )}

      {tab === 'restaurants' && (
        <>
          <div className="section-label">Gestion des restaurants</div>
          {restaurants.map(r => (
            <div key={r._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontWeight: 600 }}>{r.image} {r.nom}</div>
                <button className="btn btn-secondary btn-xs" onClick={() => toggleResto(r._id)}>
                  {r.estOuvert ? 'Fermer' : 'Ouvrir'}
                </button>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                {r.adresse} — {r.capacite} places — {r.horairesOuverture}
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'reservations' && (
        <>
          <div className="section-label">Toutes les réservations</div>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead><tr><th>Étudiant</th><th>Menu</th><th>Date</th><th>Statut</th></tr></thead>
              <tbody>
                {reservations.map(r => (
                  <tr key={r._id}>
                    <td>{r.etudiantId?.prenom} {r.etudiantId?.nom}</td>
                    <td>{r.menuId?.typeRepas}</td>
                    <td>{new Date(r.dateRepas).toLocaleDateString('fr-FR')}</td>
                    <td><span className={`badge ${r.statut === 'confirmée' ? 'badge-success' : r.statut === 'en attente' ? 'badge-warning' : 'badge-danger'}`}>{r.statut}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'users' && (
        <>
          <div className="section-label">Utilisateurs</div>
          {users.map(u => (
            <div key={u._id} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                background: u.role === 'admin' ? 'var(--accent-dim)' : 'rgba(96,165,250,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 600, fontSize: 14,
                color: u.role === 'admin' ? 'var(--accent)' : 'var(--info)',
              }}>
                {u.prenom?.[0]}{u.nom?.[0]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{u.prenom} {u.nom}</div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{u.email}</div>
              </div>
              <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-info'}`}>{u.role}</span>
            </div>
          ))}
        </>
      )}

      <button className="btn btn-danger" onClick={deconnexion} style={{ marginTop: 20 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
          <FiLogOut size={18} /> Se déconnecter
        </span>
      </button>
    </div>
  );
};

export default AdminDashboard;
