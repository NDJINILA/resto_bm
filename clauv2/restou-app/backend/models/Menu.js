const mongoose = require('mongoose');

// ─── Schéma Menu ────────────────────────────────────────────────────
const menuSchema = new mongoose.Schema(
  {
    // Relation: Restaurant "1" --> "1..*" Menu : propose
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Le restaurant est requis'],
    },
    date: {
      type: Date,
      required: [true, 'La date est requise'],
    },
    typeRepas: {
      type: String,
      required: [true, 'Le type de repas est requis'],
      enum: ['Petit-déjeuner', 'Déjeuner', 'Dîner'],
    },
    prix: {
      type: Number,
      required: [true, 'Le prix est requis'],
      min: [0, 'Le prix ne peut pas être négatif'],
    },
    plats: [
      {
        type: String,
      },
    ],
    actif: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// ─── Méthodes du diagramme ──────────────────────────────────────────

// afficherDetails()
menuSchema.methods.afficherDetails = function () {
  return {
    id: this._id,
    restaurant: this.restaurantId,
    date: this.date,
    typeRepas: this.typeRepas,
    prix: this.prix,
    plats: this.plats,
    actif: this.actif,
  };
};

// mettreAJourQuantite() → modifier les plats disponibles
menuSchema.methods.mettreAJourPlats = function (plats) {
  this.plats = plats;
  return this.save();
};

const Menu = mongoose.model('Menu', menuSchema);

module.exports = Menu;
