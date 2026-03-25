const mongoose = require('mongoose');

// ─── Schéma Réservation ─────────────────────────────────────────────
const reservationSchema = new mongoose.Schema(
  {
    // Relation: Etudiant "1" --> "0..*" Reservation : effectue
    etudiantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Utilisateur',
      required: [true, "L'étudiant est requis"],
    },
    // Relation: Reservation "1" --> "1" Menu : concerne
    menuId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Menu',
      required: [true, 'Le menu est requis'],
    },
    dateReservation: {
      type: Date,
      default: Date.now,
    },
    dateRepas: {
      type: Date,
      required: [true, 'La date du repas est requise'],
    },
    creneauHoraire: {
      type: String,
      required: [true, 'Le créneau horaire est requis'],
    },
    statut: {
      type: String,
      enum: ['en attente', 'confirmée', 'annulée', 'terminée'],
      default: 'en attente',
    },
    nombrePersonnes: {
      type: Number,
      default: 1,
      min: [1, 'Au moins 1 personne'],
      max: [10, '10 personnes maximum'],
    },
  },
  { timestamps: true }
);

// ─── Méthodes du diagramme ──────────────────────────────────────────

// confirmer()
reservationSchema.methods.confirmer = function () {
  this.statut = 'confirmée';
  return this.save();
};

// annuler()
reservationSchema.methods.annuler = function () {
  this.statut = 'annulée';
  return this.save();
};

// modifier()
reservationSchema.methods.modifier = function (updates) {
  Object.assign(this, updates);
  return this.save();
};

// genererQRCode() → délégué au service QRCode
reservationSchema.methods.genererQRCode = async function () {
  const QRCode = mongoose.model('QRCode');
  return await QRCode.generer(this._id);
};

// Index pour optimiser les requêtes fréquentes
reservationSchema.index({ etudiantId: 1, dateRepas: -1 });
reservationSchema.index({ statut: 1 });

const Reservation = mongoose.model('Reservation', reservationSchema);

module.exports = Reservation;
