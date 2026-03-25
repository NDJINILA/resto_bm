const router = require('express').Router();
const { inscription, connexion, getProfil, modifierProfil } = require('../controllers/auth.controller');
const { proteger } = require('../middleware/auth');

router.post('/inscription', inscription);
router.post('/connexion', connexion);
router.get('/profil', proteger, getProfil);
router.put('/profil', proteger, modifierProfil);

module.exports = router;
