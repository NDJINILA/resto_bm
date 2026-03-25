import React, { useState, useEffect, useCallback } from 'react';
import { FiX, FiClock } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import { reservationService, qrcodeService, paiementService } from '../../services/api';

const ReservationsTab = ({ showQRForId, onClearQR }) => {
  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState('all');
  const [qrModal, setQrModal] = useState(null); // { qr, reservation }

  const loadReservations = useCallback(async () => {
    try {
      const params = filter !== 'all' ? { statut: filter } : {};
      const res = await reservationService.getMesReservations(params);
      setReservations(res.data.data);
    } catch (err) { console.error(err); }
  }, [filter]);

  useEffect(() => { loadReservations(); }, [loadReservations]);

  useEffect(() => {
    if (showQRForId) {
      showQR(showQRForId);
      if (onClearQR) onClearQR();
    }
  }, [showQRForId]);

  const showQR = async (resId) => {
    try {
      const [qrRes, resRes] = await Promise.all([
        qrcodeService.getByReservation(resId),
        reservationService.getById(resId),
      ]);
      setQrModal({ qr: qrRes.data.data, reservation: resRes.data.data.reservation });
    } catch (err) { console.error(err); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Annuler cette réservation ?')) return;
    try {
      await reservationService.annuler(id);
      loadReservations();
    } catch (err) { alert(err.response?.data?.message || 'Erreur'); }
  };

  const handleScan = async (code) => {
    try {
      await qrcodeService.scanner(code);
      setQrModal(null);
      alert('QR Code scanné avec succès !');
    } catch (err) { alert(err.response?.data?.message || 'Erreur'); }
  };

  const filters = [['all','Toutes'],['confirmée','Confirmées'],['en attente','En attente'],['annulée','Annulées']];

  return (
    <div className="content fade-up">
      <div className="section-title">Mes réservations</div>

      <div className="toggle-group">
        {filters.map(([val, label]) => (
          <button key={val} className={`toggle-btn ${filter === val ? 'active' : ''}`} onClick={() => setFilter(val)}>{label}</button>
        ))}
      </div>

      {reservations.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📋</div><div className="empty-text">Aucune réservation</div></div>
      ) : reservations.map((res, i) => (
        <div key={res._id} className="card fade-up" style={{ padding: 0, overflow: 'hidden', animationDelay: `${i * 0.08}s` }}>
          <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{res.menuId?.typeRepas} — {res.menuId?.restaurantId?.nom}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>{new Date(res.dateRepas).toLocaleDateString('fr-FR')}</div>
            </div>
            <span className={`badge ${res.statut === 'confirmée' ? 'badge-success' : res.statut === 'en attente' ? 'badge-warning' : 'badge-danger'}`}>
              {res.statut}
            </span>
          </div>
          <div style={{ padding: '0 20px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <span style={{ color: 'var(--text-dim)' }}>Créneau</span><span>{res.creneauHoraire}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 13 }}>
              <span style={{ color: 'var(--text-dim)' }}>Personnes</span><span>{res.nombrePersonnes}</span>
            </div>
          </div>
          {res.statut !== 'annulée' && (
            <div style={{ display: 'flex', gap: 8, padding: '12px 20px', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-secondary btn-xs" onClick={() => showQR(res._id)}>QR Code</button>
              <button className="btn btn-danger btn-xs" onClick={() => handleCancel(res._id)}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiX size={14} /> Annuler</span>
              </button>
            </div>
          )}
        </div>
      ))}

      {/* QR Code Modal */}
      {qrModal && (
        <div className="modal-overlay" onClick={() => setQrModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 20px',
              background: 'linear-gradient(135deg, var(--card) 0%, rgba(226,176,74,0.05) 100%)',
              borderRadius: 20, border: '1px solid var(--border)', marginBottom: 16,
            }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, marginBottom: 20 }}>Votre ticket repas</div>
              <div style={{ padding: 16, background: 'white', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.3)', marginBottom: 20 }}>
                <QRCodeSVG value={qrModal.qr.code} size={180} />
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--text-dim)', letterSpacing: 2 }}>{qrModal.qr.code}</div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-dim)' }}>Restaurant</span><span>{qrModal.reservation?.menuId?.restaurantId?.nom}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-dim)' }}>Repas</span><span>{qrModal.reservation?.menuId?.typeRepas}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 13 }}>
                <span style={{ color: 'var(--text-dim)' }}>Statut QR</span>
                <span className={`badge ${qrModal.qr.utilise ? 'badge-danger' : 'badge-success'}`}>{qrModal.qr.utilise ? 'Utilisé' : 'Valide'}</span>
              </div>
            </div>

            {!qrModal.qr.utilise && (
              <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => handleScan(qrModal.qr.code)}>Simuler scan</button>
            )}
            <button className="btn btn-secondary" style={{ marginTop: 8 }} onClick={() => setQrModal(null)}>Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReservationsTab;
