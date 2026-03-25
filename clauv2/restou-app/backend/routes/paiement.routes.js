const router = require('express').Router();
const ctrl = require('../controllers/paiement.controller');
const { proteger, autoriser } = require('../middleware/auth');

router.get('/mes-paiements', proteger, ctrl.getMesPaiements);
router.get('/:id/recu', proteger, ctrl.getRecu);
router.get('/', proteger, autoriser('admin'), ctrl.getAll);
router.patch('/:id/rembourser', proteger, autoriser('admin'), ctrl.rembourser);

module.exports = router;
