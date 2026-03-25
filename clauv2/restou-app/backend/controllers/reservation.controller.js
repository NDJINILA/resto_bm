const Reservation = require('../models/Reservation');
const Menu = require('../models/Menu');
const Paiement = require('../models/Paiement');
const QRCode = require('../models/QRCode');
const Notification = require('../models/Notification');
const Utilisateur = require('../models/Utilisateur');

// POST /api/reservations — faireReservation()
exports.creer = async (req, res) => {
  try {
    const { menuId, dateRepas, creneauHoraire, nombrePersonnes } = req.body;
    const etudiantId = req.utilisateur._id;

    const menu = await Menu.findById(menuId).populate('restaurantId');
    if (!menu || !menu.actif) return res.status(400).json({ success: false, message: 'Menu non disponible.' });
    if (!menu.restaurantId.estOuvert) return res.status(400).json({ success: false, message: 'Restaurant fermé.' });

    const reservation = await Reservation.create({
      etudiantId, menuId, dateRepas: dateRepas || menu.date,
      creneauHoraire, nombrePersonnes: nombrePersonnes || 1, statut: 'confirmée',
    });

    const etudiant = await Utilisateur.findById(etudiantId);
    const prixBase = menu.prix * (nombrePersonnes || 1);
    const montant = etudiant.boursier ? prixBase * 0.5 : prixBase;

    const paiement = await Paiement.create({
      reservationId: reservation._id, montant,
      methode: etudiant.boursier ? 'Bourse' : 'Espèces', statut: 'payé',
    });

    const qrcode = await QRCode.generer(reservation._id);

    await Notification.envoyer(etudiantId, 'reservation',
      `Réservation confirmée : ${menu.typeRepas} au ${menu.restaurantId.nom} le ${new Date(reservation.dateRepas).toLocaleDateString('fr-FR')}`,
      reservation._id
    );

    res.status(201).json({ success: true, data: { reservation, paiement, qrcode } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reservations/mes-reservations — voirHistorique()
exports.getMesReservations = async (req, res) => {
  try {
    const filtre = { etudiantId: req.utilisateur._id };
    if (req.query.statut) filtre.statut = req.query.statut;

    const reservations = await Reservation.find(filtre)
      .populate({ path: 'menuId', populate: { path: 'restaurantId', select: 'nom adresse image' } })
      .sort({ dateReservation: -1 });

    res.json({ success: true, count: reservations.length, data: reservations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reservations/:id
exports.getById = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate({ path: 'menuId', populate: { path: 'restaurantId', select: 'nom adresse image' } })
      .populate('etudiantId', 'nom prenom email');

    if (!reservation) return res.status(404).json({ success: false, message: 'Introuvable.' });

    const paiement = await Paiement.findOne({ reservationId: reservation._id });
    const qrcode = await QRCode.findOne({ reservationId: reservation._id });

    res.json({ success: true, data: { reservation, paiement, qrcode } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/reservations/:id — modifier()
exports.modifier = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Introuvable.' });
    if (reservation.etudiantId.toString() !== req.utilisateur._id.toString() && req.utilisateur.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }

    const { creneauHoraire, nombrePersonnes } = req.body;
    if (creneauHoraire) reservation.creneauHoraire = creneauHoraire;
    if (nombrePersonnes) reservation.nombrePersonnes = nombrePersonnes;
    await reservation.save();

    res.json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/reservations/:id/annuler — annulerReservation()
exports.annuler = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Introuvable.' });
    if (reservation.etudiantId.toString() !== req.utilisateur._id.toString() && req.utilisateur.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }
    if (reservation.statut === 'annulée') return res.status(400).json({ success: false, message: 'Déjà annulée.' });

    reservation.statut = 'annulée';
    await reservation.save();

    const paiement = await Paiement.findOne({ reservationId: reservation._id });
    if (paiement && paiement.statut === 'payé') await paiement.rembourser();

    await Notification.envoyer(reservation.etudiantId, 'annulation',
      'Votre réservation a été annulée et le remboursement sera effectué.', reservation._id);

    res.json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reservations (Admin: toutes)
exports.getAll = async (req, res) => {
  try {
    const { statut, page = 1, limit = 50 } = req.query;
    const filtre = {};
    if (statut) filtre.statut = statut;

    const reservations = await Reservation.find(filtre)
      .populate('etudiantId', 'nom prenom email')
      .populate({ path: 'menuId', populate: { path: 'restaurantId', select: 'nom' } })
      .sort({ dateReservation: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));

    const total = await Reservation.countDocuments(filtre);
    res.json({ success: true, count: reservations.length, total, data: reservations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/reservations/:id/valider (Admin: validerReservation)
exports.valider = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Introuvable.' });
    await reservation.confirmer();
    await Notification.envoyer(reservation.etudiantId, 'reservation',
      "Votre réservation a été validée par l'administration.", reservation._id);
    res.json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reservations/stats (Admin: genererRapport)
exports.getStats = async (req, res) => {
  try {
    const [total, confirmees, annulees, enAttente] = await Promise.all([
      Reservation.countDocuments(),
      Reservation.countDocuments({ statut: 'confirmée' }),
      Reservation.countDocuments({ statut: 'annulée' }),
      Reservation.countDocuments({ statut: 'en attente' }),
    ]);
    const paiements = await Paiement.find({ statut: 'payé' });
    const revenus = paiements.reduce((s, p) => s + p.montant, 0);
    res.json({ success: true, data: { total, confirmees, annulees, enAttente, revenus } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
