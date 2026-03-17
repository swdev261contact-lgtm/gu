const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  generatePoules,
  getPoulesByCompetition,
  getPoule,
  generateTableauFinal,
  deletePoules,
  getPouleClassement
} = require('../controllers/pouleController');

const router = express.Router();

router.post(
  '/generate',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('competitionId est requis'),
    body('categorie').isIn(['individuHomme', 'individuFemme', 'junior', 'doublette']).withMessage('Catégorie invalide'),
    validate
  ],
  generatePoules
);

router.post(
  '/tableau-final',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('competitionId est requis'),
    body('categorie').isIn(['individuHomme', 'individuFemme', 'junior', 'doublette']).withMessage('Catégorie invalide'),
    body('qualifies').isArray().withMessage('qualifies doit être un tableau'),
    validate
  ],
  generateTableauFinal
);

router.delete(
  '/delete',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('competitionId est requis'),
    body('categorie').isIn(['individuHomme', 'individuFemme', 'junior', 'doublette']).withMessage('Catégorie invalide'),
    validate
  ],
  deletePoules
);

router.get('/competition/:competitionId', getPoulesByCompetition);

router.get('/:id', getPoule);

router.get('/:id/classement', getPouleClassement);

module.exports = router;
