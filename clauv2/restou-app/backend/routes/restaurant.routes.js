const router = require('express').Router();
const ctrl = require('../controllers/restaurant.controller');
const { proteger, autoriser } = require('../middleware/auth');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.get('/:id/menus', ctrl.getMenus);

// Admin seulement
router.post('/', proteger, autoriser('admin'), ctrl.creer);
router.put('/:id', proteger, autoriser('admin'), ctrl.modifier);
router.delete('/:id', proteger, autoriser('admin'), ctrl.supprimer);
router.patch('/:id/toggle', proteger, autoriser('admin'), ctrl.toggleOuverture);

module.exports = router;
