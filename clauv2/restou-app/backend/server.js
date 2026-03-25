const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Charger les variables d'environnement
dotenv.config();

// Connexion à MongoDB
connectDB();

const app = express();

// ─── Middleware ──────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Routes API ─────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/utilisateurs', require('./routes/utilisateur.routes'));
app.use('/api/restaurants', require('./routes/restaurant.routes'));
app.use('/api/menus', require('./routes/menu.routes'));
app.use('/api/reservations', require('./routes/reservation.routes'));
app.use('/api/paiements', require('./routes/paiement.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
app.use('/api/qrcodes', require('./routes/qrcode.routes'));

// ─── Route de test ──────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'RestoU API fonctionne correctement' });
});

// ─── Gestion des erreurs globale ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Erreur interne du serveur',
  });
});

// ─── Démarrage du serveur ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur RestoU démarré sur le port ${PORT}`);
  console.log(`📡 API disponible sur http://localhost:${PORT}/api`);
});
