const Utilisateur = require('../models/Utilisateur');
const Etudiant = require('../models/Etudiant');
const Administrateur = require('../models/Administrateur');

exports.inscription = async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, telephone, role, numeroEtudiant, filiere, niveauEtude, boursier, matricule } = req.body;

    const existant = await Utilisateur.findOne({ email });
    if (existant) {
      return res.status(400).json({ success: false, message: 'Cet email est déjà utilisé.' });
    }

    let utilisateur;
    if (role === 'admin') {
      utilisateur = await Administrateur.create({ nom, prenom, email, motDePasse, telephone, matricule });
    } else {
      utilisateur = await Etudiant.create({ nom, prenom, email, motDePasse, telephone, numeroEtudiant, filiere, niveauEtude, boursier: boursier || false });
    }

    const token = utilisateur.genererToken();
    res.status(201).json({ success: true, data: { utilisateur, token } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.connexion = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    if (!email || !motDePasse) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis.' });
    }
    const utilisateur = await Utilisateur.findOne({ email }).select('+motDePasse');
    if (!utilisateur || !(await utilisateur.verifierMotDePasse(motDePasse))) {
      return res.status(401).json({ success: false, message: 'Identifiants invalides.' });
    }
    const token = utilisateur.genererToken();
    res.json({ success: true, data: { utilisateur, token } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProfil = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findById(req.utilisateur._id);
    res.json({ success: true, data: utilisateur });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifierProfil = async (req, res) => {
  try {
    const champsAutorisés = ['nom', 'prenom', 'telephone'];
    const updates = {};
    champsAutorisés.forEach((c) => { if (req.body[c] !== undefined) updates[c] = req.body[c]; });
    const utilisateur = await Utilisateur.findByIdAndUpdate(req.utilisateur._id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: utilisateur });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
