import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [utilisateur, setUtilisateur] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('utilisateur');
    if (token && savedUser) {
      try {
        setUtilisateur(JSON.parse(savedUser));
      } catch {
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  const connexion = async (email, motDePasse) => {
    const response = await authService.connexion({ email, motDePasse });
    const { utilisateur: user, token } = response.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('utilisateur', JSON.stringify(user));
    setUtilisateur(user);
    return user;
  };

  const inscription = async (data) => {
    const response = await authService.inscription(data);
    const { utilisateur: user, token } = response.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('utilisateur', JSON.stringify(user));
    setUtilisateur(user);
    return user;
  };

  const deconnexion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    setUtilisateur(null);
  };

  const isAdmin = utilisateur?.role === 'admin';
  const isEtudiant = utilisateur?.role === 'etudiant';

  return (
    <AuthContext.Provider value={{
      utilisateur, loading, connexion, inscription, deconnexion, isAdmin, isEtudiant,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
