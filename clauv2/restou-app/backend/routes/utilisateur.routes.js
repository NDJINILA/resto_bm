const router = require('express').Router();
const ctrl = require('../controllers/utilisateur.controller');
const { proteger, autoriser } = require('../middleware/auth');

router.get('/', proteger, autoriser('admin'), ctrl.getAll);
router.get('/:id', proteger, autoriser('admin'), ctrl.getById);
router.delete('/:id', proteger, autoriser('admin'), ctrl.supprimer);

module.exports = router;
