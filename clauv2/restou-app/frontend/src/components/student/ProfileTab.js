import React from 'react';
import { FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const ProfileTab = () => {
  const { utilisateur, deconnexion } = useAuth();
  if (!utilisateur) return null;

  const Row = ({ label, value }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
      <span style={{ color: 'var(--text-dim)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );

  return (
    <div className="content fade-up">
      <div className="card">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 24 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), #d4943a)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 700, color: 'var(--bg)', marginBottom: 12,
            fontFamily: "'Playfair Display', serif",
          }}>
            {utilisateur.prenom?.[0]}{utilisateur.nom?.[0]}
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 600 }}>
            {utilisateur.prenom} {utilisateur.nom}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 4 }}>{utilisateur.email}</div>
        </div>

        <div style={{ marginTop: 12 }}>
          <Row label="Téléphone" value={utilisateur.telephone} />
          {utilisateur.role === 'etudiant' && (
            <>
              <Row label="N° Étudiant" value={utilisateur.numeroEtudiant} />
              <Row label="Filière" value={utilisateur.filiere} />
              <Row label="Niveau" value={utilisateur.niveauEtude} />
              <Row label="Boursier" value={
                <span className={`badge ${utilisateur.boursier ? 'badge-success' : 'badge-info'}`}>
                  {utilisateur.boursier ? 'Oui' : 'Non'}
                </span>
              } />
            </>
          )}
          <Row label="Rôle" value={<span className="badge badge-info">{utilisateur.role === 'admin' ? 'Administrateur' : 'Étudiant'}</span>} />
        </div>
      </div>

      <button className="btn btn-danger" onClick={deconnexion} style={{ marginTop: 16 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
          <FiLogOut size={18} /> Se déconnecter
        </span>
      </button>
    </div>
  );
};

export default ProfileTab;
