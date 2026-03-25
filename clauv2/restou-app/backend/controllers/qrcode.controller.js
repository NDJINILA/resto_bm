const QRCode = require('../models/QRCode');

exports.getByReservation = async (req, res) => {
  try {
    const qrcode = await QRCode.findOne({ reservationId: req.params.reservationId }).populate('reservationId');
    if (!qrcode) return res.status(404).json({ success: false, message: 'QR Code introuvable.' });
    res.json({ success: true, data: qrcode });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.valider = async (req, res) => {
  try {
    const qrcode = await QRCode.findOne({ code: req.params.code });
    if (!qrcode) return res.status(404).json({ success: false, message: 'QR Code introuvable.' });
    const result = qrcode.valider();
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.scanner = async (req, res) => {
  try {
    const qrcode = await QRCode.findOne({ code: req.params.code });
    if (!qrcode) return res.status(404).json({ success: false, message: 'QR Code introuvable.' });
    const result = await qrcode.scanner();
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
