const Paiement = require('../models/Paiement');
const Reservation = require('../models/Reservation');

exports.getMesPaiements = async (req, res) => {
  try {
    const reservations = await Reservation.find({ etudiantId: req.utilisateur._id }).select('_id');
    const paiements = await Paiement.find({ reservationId: { $in: reservations.map(r => r._id) } })
      .populate({ path: 'reservationId', populate: { path: 'menuId', populate: { path: 'restaurantId', select: 'nom' } } })
      .sort({ datePaiement: -1 });
    res.json({ success: true, count: paiements.length, data: paiements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRecu = async (req, res) => {
  try {
    const paiement = await Paiement.findById(req.params.id);
    if (!paiement) return res.status(404).json({ success: false, message: 'Introuvable.' });
    res.json({ success: true, data: paiement.genererRecu() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const filtre = {};
    if (req.query.statut) filtre.statut = req.query.statut;
    const paiements = await Paiement.find(filtre)
      .populate({ path: 'reservationId', populate: [{ path: 'etudiantId', select: 'nom prenom' }, { path: 'menuId', select: 'typeRepas' }] })
      .sort({ datePaiement: -1 });
    res.json({ success: true, count: paiements.length, data: paiements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.rembourser = async (req, res) => {
  try {
    const paiement = await Paiement.findById(req.params.id);
    if (!paiement) return res.status(404).json({ success: false, message: 'Introuvable.' });
    if (paiement.statut !== 'payé') return res.status(400).json({ success: false, message: 'Impossible.' });
    await paiement.rembourser();
    res.json({ success: true, data: paiement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
