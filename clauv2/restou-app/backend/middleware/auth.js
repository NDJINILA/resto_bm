const jwt = require('jsonwebtoken');
const Utilisateur = require('../models/Utilisateur');

// ─── Vérifier l'authentification ────────────────────────────────────
const proteger = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé. Veuillez vous connecter.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'restou_secret_key_2026');
    req.utilisateur = await Utilisateur.findById(decoded.id);

    if (!req.utilisateur) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur introuvable.',
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token invalide ou expiré.',
    });
  }
};

// ─── Restreindre par rôle ───────────────────────────────────────────
const autoriser = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.utilisateur.role)) {
      return res.status(403).json({
        success: false,
        message: `Le rôle "${req.utilisateur.role}" n'est pas autorisé à accéder à cette ressource.`,
      });
    }
    next();
  };
};

module.exports = { proteger, autoriser };
