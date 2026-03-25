const mongoose = require('mongoose');
const crypto = require('crypto');

// ─── Schéma QRCode ──────────────────────────────────────────────────
const qrcodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
    },
    // Relation: Reservation "1" --> "1" QRCode : produit
    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation',
      required: true,
      unique: true,
    },
    dateExpiration: {
      type: Date,
      required: true,
    },
    utilise: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ─── Méthodes du diagramme ──────────────────────────────────────────

// generer() → méthode statique
qrcodeSchema.statics.generer = async function (reservationId) {
  const Reservation = mongoose.model('Reservation');
  const reservation = await Reservation.findById(reservationId);

  if (!reservation) {
    throw new Error('Réservation introuvable');
  }

  const code = `QR-${reservationId.toString().slice(-6).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  // Expiration = fin du jour du repas
  const expiration = new Date(reservation.dateRepas);
  expiration.setHours(23, 59, 59, 999);

  return await this.create({
    code,
    reservationId,
    dateExpiration: expiration,
  });
};

// valider()
qrcodeSchema.methods.valider = function () {
  if (this.utilise) {
    return { valide: false, raison: 'QR Code déjà utilisé' };
  }
  if (new Date() > this.dateExpiration) {
    return { valide: false, raison: 'QR Code expiré' };
  }
  return { valide: true };
};

// scanner()
qrcodeSchema.methods.scanner = async function () {
  const validation = this.valider();
  if (!validation.valide) {
    return validation;
  }
  this.utilise = true;
  await this.save();
  return { valide: true, message: 'QR Code scanné avec succès' };
};

const QRCode = mongoose.model('QRCode', qrcodeSchema);

module.exports = QRCode;
