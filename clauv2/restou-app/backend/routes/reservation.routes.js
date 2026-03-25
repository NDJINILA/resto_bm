const router = require('express').Router();
const ctrl = require('../controllers/reservation.controller');
const { proteger, autoriser } = require('../middleware/auth');

// Étudiant
router.get('/mes-reservations', proteger, ctrl.getMesReservations);
router.post('/', proteger, ctrl.creer);
router.get('/:id', proteger, ctrl.getById);
router.put('/:id', proteger, ctrl.modifier);
router.patch('/:id/annuler', proteger, ctrl.annuler);

// Admin
router.get('/', proteger, autoriser('admin'), ctrl.getAll);
router.get('/admin/stats', proteger, autoriser('admin'), ctrl.getStats);
router.patch('/:id/valider', proteger, autoriser('admin'), ctrl.valider);

module.exports = router;
