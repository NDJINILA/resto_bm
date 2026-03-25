import React, { useState, useEffect } from 'react';
import { FiArrowLeft, FiClock, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { restaurantService, reservationService } from '../../services/api';

const RestaurantDetail = ({ restaurant, onBack, onReservationSuccess }) => {
  const { utilisateur } = useAuth();
  const [menus, setMenus] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [form, setForm] = useState({ creneau: '12:00 - 13:00', personnes: 1 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (restaurant) {
      restaurantService.getMenus(restaurant._id).then(res => setMenus(res.data.data)).catch(console.error);
    }
  }, [restaurant]);

  const handleReserve = async () => {
    if (!selectedMenu) return;
    setLoading(true);
    try {
      await reservationService.creer({
        menuId: selectedMenu._id,
        dateRepas: selectedMenu.date,
        creneauHoraire: form.creneau,
        nombrePersonnes: form.personnes,
      });
      setShowModal(false);
      setSelectedMenu(null);
      if (onReservationSuccess) onReservationSuccess();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setLoading(false);
    }
  };

  const prixFinal = (menu) => utilisateur?.boursier ? menu.prix * 0.5 : menu.prix;

  if (!restaurant) return null;

  return (
    <div className="content fade-up">
      <button onClick={onBack} style={{
        marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8,
        background: 'none', border: 'none', color: 'var(--text)', cursor: 'pointer',
        fontFamily: 'inherit', fontSize: 14,
      }}>
        <FiArrowLeft size={18} /> Retour
      </button>

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>{restaurant.image || '🍽️'}</div>
        <div className="section-title">{restaurant.nom}</div>
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 6 }}>{restaurant.adresse}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, fontSize: 12, color: 'var(--text-dim)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiClock size={14} /> {restaurant.horairesOuverture}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiUsers size={14} /> {restaurant.capacite} places</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <span className={`badge ${restaurant.estOuvert ? 'badge-success' : 'badge-danger'}`}>
            {restaurant.estOuvert ? 'Ouvert' : 'Fermé'}
          </span>
        </div>
      </div>

      <div className="section-label">Menus disponibles</div>
      {menus.length === 0 ? (
        <div className="empty-state"><div className="empty-text">Aucun menu disponible</div></div>
      ) : menus.map((menu, i) => (
        <div key={menu._id} className="card fade-up" style={{ cursor: 'pointer', animationDelay: `${i * 0.1}s` }}
          onClick={() => { setSelectedMenu(menu); setShowModal(true); }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{menu.typeRepas}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{new Date(menu.date).toLocaleDateString('fr-FR')}</div>
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: 'var(--accent)', fontWeight: 700 }}>
              {utilisateur?.boursier && (
                <span style={{ textDecoration: 'line-through', color: 'var(--text-dim)', fontSize: 14, marginRight: 6 }}>{menu.prix} DH</span>
              )}
              {prixFinal(menu).toFixed(1)} DH
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {menu.plats?.map((plat, j) => (
              <div key={j} style={{ fontSize: 13, color: 'var(--text-dim)', paddingLeft: 12, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, color: 'var(--accent)', fontSize: 8, top: 3 }}>◆</span>
                {plat}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>Réserver →</span>
          </div>
        </div>
      ))}

      {/* Reservation Modal */}
      {showModal && selectedMenu && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">Nouvelle réservation</div>

            <div className="card" style={{ background: 'rgba(226,176,74,0.06)' }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{selectedMenu.typeRepas} — {restaurant.nom}</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 8 }}>{new Date(selectedMenu.date).toLocaleDateString('fr-FR')}</div>
              {selectedMenu.plats?.map((p, i) => (
                <div key={i} style={{ fontSize: 13, color: 'var(--text-dim)', paddingLeft: 12, position: 'relative', marginBottom: 4 }}>
                  <span style={{ position: 'absolute', left: 0, color: 'var(--accent)', fontSize: 8, top: 3 }}>◆</span>{p}
                </div>
              ))}
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: 'var(--accent)', fontWeight: 700, marginTop: 12 }}>
                {prixFinal(selectedMenu).toFixed(1)} DH
                {utilisateur?.boursier && <span style={{ fontSize: 12, color: 'var(--success)', marginLeft: 8, fontFamily: "'DM Sans'" }}> -50% bourse</span>}
              </div>
            </div>

            <div className="input-group">
              <label>Créneau horaire</label>
              <select value={form.creneau} onChange={(e) => setForm({ ...form, creneau: e.target.value })}>
                {(selectedMenu.typeRepas === 'Déjeuner'
                  ? ['11:30 - 12:30', '12:00 - 13:00', '12:30 - 13:30', '13:00 - 14:00']
                  : ['18:30 - 19:30', '19:00 - 20:00', '19:30 - 20:30', '20:00 - 21:00']
                ).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="input-group">
              <label>Nombre de personnes</label>
              <select value={form.personnes} onChange={(e) => setForm({ ...form, personnes: parseInt(e.target.value) })}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div className="card" style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 4 }}>Résumé du paiement</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>Méthode</span>
                <span style={{ fontWeight: 600 }}>{utilisateur?.boursier ? 'Bourse universitaire' : 'Espèces / Carte'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginTop: 4 }}>
                <span>Total</span>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{(prixFinal(selectedMenu) * form.personnes).toFixed(1)} DH</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={handleReserve} disabled={loading}>
                {loading ? 'En cours...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
