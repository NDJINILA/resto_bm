const router = require('express').Router();
const ctrl = require('../controllers/notification.controller');
const { proteger, autoriser } = require('../middleware/auth');

router.get('/mes-notifications', proteger, ctrl.getMesNotifications);
router.get('/non-lues/count', proteger, ctrl.countNonLues);
router.patch('/:id/lue', proteger, ctrl.marquerCommeLue);
router.patch('/tout-lire', proteger, ctrl.toutMarquerCommeLue);
router.post('/', proteger, autoriser('admin'), ctrl.envoyer);

module.exports = router;
