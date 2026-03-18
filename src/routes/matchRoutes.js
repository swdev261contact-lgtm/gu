const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  createMatch,
  getMatchs,
  getMatchsByCompetition,
  getMatch,
  updateMatch,
  updateMatchScore,
  updateMatchStatut,
  deleteMatch,
  getPouleClassement
} = require('../controllers/matchController');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('admin', 'club'),
  [
    body('competition').notEmpty().withMessage('La compétition est requise'),
    body('joueur1').notEmpty().withMessage('Le joueur 1 est requis'),
    body('joueur2').notEmpty().withMessage('Le joueur 2 est requis'),
    body('phase').optional().isIn(['poules', 'huitiemes', 'quarts', 'demi-finales', 'finale', 'petite-finale']).withMessage('Phase invalide'),
    body('statut').optional().isIn(['à venir', 'en cours', 'terminé', 'forfait']).withMessage('Statut invalide'),
    validate
  ],
  createMatch
);

router.get('/', getMatchs);

router.get('/competition/:competitionId', getMatchsByCompetition);

router.get('/poule/:pouleId/classement', getPouleClassement);

router.get('/:id', getMatch);

router.put(
  '/:id',
  protect,
  authorize('admin', 'club'),
  [
    body('score1').optional().isInt({ min: 0 }).withMessage('score1 doit être un entier positif'),
    body('score2').optional().isInt({ min: 0 }).withMessage('score2 doit être un entier positif'),
    body('statut').optional().isIn(['à venir', 'en cours', 'terminé', 'forfait']).withMessage('Statut invalide'),
    validate
  ],
  updateMatch
);

router.patch(
  '/:id/score',
  protect,
  authorize('admin', 'club'),
  [
    body('score1').isInt({ min: 0 }).withMessage('score1 doit être un entier positif'),
    body('score2').isInt({ min: 0 }).withMessage('score2 doit être un entier positif'),
    validate
  ],
  updateMatchScore
);

router.patch(
  '/:id/statut',
  protect,
  authorize('admin', 'club'),
  [
    body('statut').isIn(['à venir', 'en cours', 'terminé', 'forfait']).withMessage('Statut invalide'),
    validate
  ],
  updateMatchStatut
);

router.delete(
  '/:id',
  protect,
  authorize('admin', 'club'),
  deleteMatch
);

module.exports = router;
