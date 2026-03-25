const mongoose = require('mongoose');
const Utilisateur = require('./Utilisateur');

// ─── Schéma Administrateur (hérite de Utilisateur) ──────────────────
const administrateurSchema = new mongoose.Schema({
  matricule: {
    type: String,
    required: [true, 'Le matricule est requis'],
    unique: true,
  },
});

// ─── Méthodes de classe du diagramme ────────────────────────────────

// gererMenus() → géré via le controller menu
// gererRestaurants() → géré via le controller restaurant
// validerReservation() → géré via le controller reservation
// genererRapport() → géré via le controller rapport
// gererUtilisateurs() → géré via le controller utilisateur

const Administrateur = Utilisateur.discriminator('admin', administrateurSchema);

module.exports = Administrateur;
