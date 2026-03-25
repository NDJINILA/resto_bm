const mongoose = require('mongoose');
const Utilisateur = require('./Utilisateur');

// ─── Schéma Etudiant (hérite de Utilisateur) ────────────────────────
const etudiantSchema = new mongoose.Schema({
  numeroEtudiant: {
    type: String,
    required: [true, "Le numéro étudiant est requis"],
    unique: true,
  },
  filiere: {
    type: String,
    required: [true, 'La filière est requise'],
  },
  niveauEtude: {
    type: String,
    required: [true, "Le niveau d'étude est requis"],
    enum: ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2', 'Doctorat'],
  },
  boursier: {
    type: Boolean,
    default: false,
  },
});

// ─── Méthodes de classe du diagramme ────────────────────────────────

// consulterMenu() → géré via les routes API
// faireReservation() → géré via le controller reservation
// annulerReservation() → géré via le controller reservation
// voirHistorique() → géré via le controller reservation

const Etudiant = Utilisateur.discriminator('etudiant', etudiantSchema);

module.exports = Etudiant;
