const Notification = require('../models/Notification');

exports.getMesNotifications = async (req, res) => {
  try {
    const filtre = { etudiantId: req.utilisateur._id };
    if (req.query.lue !== undefined) filtre.lue = req.query.lue === 'true';
    const notifications = await Notification.find(filtre).sort({ dateEnvoi: -1 });
    res.json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.countNonLues = async (req, res) => {
  try {
    const count = await Notification.countDocuments({ etudiantId: req.utilisateur._id, lue: false });
    res.json({ success: true, data: { count } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.marquerCommeLue = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ success: false, message: 'Introuvable.' });
    if (notification.etudiantId.toString() !== req.utilisateur._id.toString()) {
      return res.status(403).json({ success: false, message: 'Non autorisé.' });
    }
    await notification.marquerCommeLue();
    res.json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toutMarquerCommeLue = async (req, res) => {
  try {
    await Notification.updateMany({ etudiantId: req.utilisateur._id, lue: false }, { lue: true });
    res.json({ success: true, message: 'Toutes marquées comme lues.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.envoyer = async (req, res) => {
  try {
    const { etudiantId, type, message } = req.body;
    const notification = await Notification.envoyer(etudiantId, type, message);
    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
