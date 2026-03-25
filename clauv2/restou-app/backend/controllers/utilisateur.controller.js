const Utilisateur = require('../models/Utilisateur');

exports.getAll = async (req, res) => {
  try {
    const filtre = {};
    if (req.query.role) filtre.role = req.query.role;
    const utilisateurs = await Utilisateur.find(filtre).sort({ createdAt: -1 });
    res.json({ success: true, count: utilisateurs.length, data: utilisateurs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findById(req.params.id);
    if (!utilisateur) return res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
    res.json({ success: true, data: utilisateur });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimer = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findByIdAndDelete(req.params.id);
    if (!utilisateur) return res.status(404).json({ success: false, message: 'Introuvable.' });
    res.json({ success: true, message: 'Utilisateur supprimé.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
