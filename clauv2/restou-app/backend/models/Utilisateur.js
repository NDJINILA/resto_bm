const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ─── Schéma de base: Utilisateur ────────────────────────────────────
const utilisateurSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    prenom: {
      type: String,
      required: [true, 'Le prénom est requis'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide'],
    },
    motDePasse: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [4, 'Le mot de passe doit contenir au moins 4 caractères'],
      select: false,
    },
    telephone: {
      type: String,
      match: [/^0[0-9]{9}$/, 'Numéro de téléphone invalide'],
    },
    role: {
      type: String,
      enum: ['etudiant', 'admin'],
      default: 'etudiant',
    },
  },
  {
    timestamps: true,
    discriminatorKey: 'role',
  }
);

// ─── Méthodes ───────────────────────────────────────────────────────

// Hash du mot de passe avant sauvegarde
utilisateurSchema.pre('save', async function (next) {
  if (!this.isModified('motDePasse')) return next();
  const salt = await bcrypt.genSalt(10);
  this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
  next();
});

// seConnecter: Vérifier le mot de passe
utilisateurSchema.methods.verifierMotDePasse = async function (motDePasse) {
  return await bcrypt.compare(motDePasse, this.motDePasse);
};

// Générer un JWT
utilisateurSchema.methods.genererToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET || 'restou_secret_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// modifierProfil: ne pas retourner le mot de passe
utilisateurSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.motDePasse;
  return obj;
};

const Utilisateur = mongoose.model('Utilisateur', utilisateurSchema);

module.exports = Utilisateur;
