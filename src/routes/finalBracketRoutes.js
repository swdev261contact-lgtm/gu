const express = require('express');
const { body, query } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  generateFinalBracket,
  getBracketStatus,
  getSystemDescription,
  getPointsFormula,
  simulatePoints,
  analyzeQualification,
  getFinalResults
} = require('../controllers/finalBracketController');

const router = express.Router();

router.post(
  '/generate',
  protect,
  authorize('admin', 'club'),
  [
    body('competitionId').notEmpty().withMessage('competitionId est requis'),
    body('categorie').isIn(['individuHomme', 'individuFemme', 'junior', 'doublette']).withMessage('Catégorie invalide'),
    body('systemType').optional().isIn(['douze', '4/3/2', '8/4/2', '16/8/4']).withMessage('Système invalide'),
    validate
  ],
  generateFinalBracket
);

router.get(
  '/status',
  [
    query('competitionId').notEmpty().withMessage('competitionId requis'),
    query('categorie').notEmpty().withMessage('categorie requise'),
    validate
  ],
  getBracketStatus
);

router.get('/results', getFinalResults);

router.get('/systems', getSystemDescription);

router.get('/formula', getPointsFormula);

router.post(
  '/simulate-points',
  [
    body('position').isIn([1, 2, 3, 4, '1', '2', '3', '4', 'premier', 'deuxieme', 'troisieme', 'quatrieme']).withMessage('Position invalide'),
    validate
  ],
  simulatePoints
);

router.get('/analyze-qualification', analyzeQualification);

module.exports = router;
