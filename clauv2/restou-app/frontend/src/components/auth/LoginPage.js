import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { connexion } = useAuth();
  const [form, setForm] = useState({ email: '', motDePasse: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await connexion(form.email, form.motDePasse);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', padding: '32px 24px',
      background: 'radial-gradient(ellipse at top, rgba(226,176,74,0.08) 0%, transparent 60%), var(--bg)',
    }}>
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700 }}>
          Resto<span style={{ color: 'var(--accent)' }}>U</span>
        </div>
        <div style={{ color: 'var(--text-dim)', fontSize: 14, letterSpacing: 2, textTransform: 'uppercase', marginTop: 8 }}>
          Restaurant Universitaire
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Email</label>
          <input type="email" placeholder="votre@email.ma" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="input-group">
          <label>Mot de passe</label>
          <input type="password" placeholder="••••••••" value={form.motDePasse}
            onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required />
        </div>

        {error && (
          <div style={{ background: 'rgba(248,113,113,0.15)', color: 'var(--danger)', padding: '12px 16px', borderRadius: 12, fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-dim)', fontSize: 12 }}>
        <div style={{ marginBottom: 8 }}>Comptes de test :</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, fontFamily: 'monospace' }}>
          <span>youssef@univ.ma / 1234</span>
          <span>admin@univ.ma / admin123</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
