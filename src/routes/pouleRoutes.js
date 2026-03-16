const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  generatePoulesForCompetition,
  getPoulesByCompetition,
  getPoule,
  generateTableauFinal,
  deletePoules
} = require('../controllers/pouleController');

const router = express.Router();

router.post(
  '/generate',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('L\'ID de la compétition est requis'),
    body('categorie').isIn(['individuHomme', 'individuFemme', 'junior', 'doublette']).withMessage('Catégorie invalide'),
    validate
  ],
  generatePoulesForCompetition
);

router.post(
  '/tableau-final',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('L\'ID de la compétition est requis'),
    body('categorie').notEmpty().withMessage('La catégorie est requise'),
    body('qualifies').isArray({ min: 2 }).withMessage('Liste des qualifiés requise'),
    validate
  ],
  generateTableauFinal
);

router.delete(
  '/delete',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('L\'ID de la compétition est requis'),
    body('categorie').notEmpty().withMessage('La catégorie est requise'),
    validate
  ],
  deletePoules
);

router.get('/competition/:competitionId', getPoulesByCompetition);

router.get('/:id', getPoule);

module.exports = router;
