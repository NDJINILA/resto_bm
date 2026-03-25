const router = require('express').Router();
const ctrl = require('../controllers/menu.controller');
const { proteger, autoriser } = require('../middleware/auth');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', proteger, autoriser('admin'), ctrl.creer);
router.put('/:id', proteger, autoriser('admin'), ctrl.modifier);
router.delete('/:id', proteger, autoriser('admin'), ctrl.supprimer);

module.exports = router;
