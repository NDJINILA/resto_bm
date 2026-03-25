const mongoose = require('mongoose');

// ─── Schéma Notification ────────────────────────────────────────────
const notificationSchema = new mongoose.Schema(
  {
    // Relation: Etudiant "1" --> "0..*" Notification : reçoit
    etudiantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Utilisateur',
      required: true,
    },
    // Relation: Reservation "1" --> "0..*" Notification : déclenche
    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation',
    },
    type: {
      type: String,
      required: true,
      enum: ['reservation', 'annulation', 'rappel', 'info', 'paiement'],
    },
    message: {
      type: String,
      required: [true, 'Le message est requis'],
    },
    dateEnvoi: {
      type: Date,
      default: Date.now,
    },
    lue: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ─── Méthodes du diagramme ──────────────────────────────────────────

// envoyer() → méthode statique pour créer et envoyer
notificationSchema.statics.envoyer = async function (etudiantId, type, message, reservationId = null) {
  return await this.create({
    etudiantId,
    type,
    message,
    reservationId,
    dateEnvoi: new Date(),
  });
};

// marquerCommeLue()
notificationSchema.methods.marquerCommeLue = function () {
  this.lue = true;
  return this.save();
};

// Index pour les requêtes fréquentes
notificationSchema.index({ etudiantId: 1, lue: 1, dateEnvoi: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
