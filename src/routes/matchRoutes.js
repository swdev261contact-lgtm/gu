const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  getMatchs,
  getMatchsByCompetition,
  getMatch,
  updateMatch,
  getPouleClassement
} = require('../controllers/matchController');

const router = express.Router();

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

module.exports = router;
