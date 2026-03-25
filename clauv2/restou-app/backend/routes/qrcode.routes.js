const router = require('express').Router();
const ctrl = require('../controllers/qrcode.controller');
const { proteger, autoriser } = require('../middleware/auth');

router.get('/reservation/:reservationId', proteger, ctrl.getByReservation);
router.get('/valider/:code', proteger, ctrl.valider);
router.patch('/scanner/:code', proteger, autoriser('admin'), ctrl.scanner);

module.exports = router;
