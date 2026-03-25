const mongoose = require('mongoose');

// ─── Schéma Paiement ────────────────────────────────────────────────
const paiementSchema = new mongoose.Schema(
  {
    // Relation: Reservation "1" --> "1" Paiement : génère
    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation',
      required: [true, 'La réservation est requise'],
      unique: true,
    },
    montant: {
      type: Number,
      required: [true, 'Le montant est requis'],
      min: [0, 'Le montant ne peut pas être négatif'],
    },
    datePaiement: {
      type: Date,
      default: Date.now,
    },
    methode: {
      type: String,
      required: [true, 'La méthode de paiement est requise'],
      enum: ['Bourse', 'Espèces', 'Carte bancaire', 'Virement'],
    },
    statut: {
      type: String,
      enum: ['en attente', 'payé', 'remboursé', 'échoué'],
      default: 'en attente',
    },
    transactionId: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

// ─── Méthodes du diagramme ──────────────────────────────────────────

// traiter()
paiementSchema.methods.traiter = function () {
  this.statut = 'payé';
  this.transactionId = `TXN${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  return this.save();
};

// rembourser()
paiementSchema.methods.rembourser = function () {
  this.statut = 'remboursé';
  return this.save();
};

// genererRecu()
paiementSchema.methods.genererRecu = function () {
  return {
    transactionId: this.transactionId,
    montant: this.montant,
    methode: this.methode,
    date: this.datePaiement,
    statut: this.statut,
  };
};

// Générer transactionId automatiquement
paiementSchema.pre('save', function (next) {
  if (!this.transactionId) {
    this.transactionId = `TXN${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
  next();
});

const Paiement = mongoose.model('Paiement', paiementSchema);

module.exports = Paiement;
