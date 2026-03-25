const mongoose = require('mongoose');

// ─── Schéma Restaurant ──────────────────────────────────────────────
const restaurantSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du restaurant est requis'],
      trim: true,
    },
    adresse: {
      type: String,
      required: [true, "L'adresse est requise"],
    },
    capacite: {
      type: Number,
      required: [true, 'La capacité est requise'],
      min: [1, 'La capacité doit être supérieure à 0'],
    },
    horairesOuverture: {
      type: String,
      required: [true, "Les horaires d'ouverture sont requis"],
    },
    estOuvert: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      default: '🍽️',
    },
    // Relation: Administrateur "1" --> "0..*" Restaurant : gère
    gerantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Utilisateur',
    },
  },
  { timestamps: true }
);

// ─── Méthodes du diagramme ──────────────────────────────────────────

// getMenusDuJour()
restaurantSchema.methods.getMenusDuJour = async function () {
  const Menu = mongoose.model('Menu');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return await Menu.find({
    restaurantId: this._id,
    date: { $gte: today, $lt: tomorrow },
    actif: true,
  });
};

// verifierDisponibilite()
restaurantSchema.methods.verifierDisponibilite = async function (date, creneau) {
  const Reservation = mongoose.model('Reservation');
  const count = await Reservation.countDocuments({
    menuId: { $in: await mongoose.model('Menu').find({ restaurantId: this._id }).select('_id') },
    dateRepas: date,
    creneauHoraire: creneau,
    statut: { $ne: 'annulée' },
  });
  return count < this.capacite;
};

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

module.exports = Restaurant;
