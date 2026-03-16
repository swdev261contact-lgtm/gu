const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getMatchs,
  getMatch,
  updateMatch,
  getMatchsByCompetition,
  getClassementPoule
} = require('../controllers/matchController');

const router = express.Router();

router.get('/', getMatchs);

router.get('/competition/:competitionId', getMatchsByCompetition);

router.get('/poule/:pouleId/classement', getClassementPoule);

router.get('/:id', getMatch);

router.put(
  '/:id',
  protect,
  authorize('admin', 'club'),
  updateMatch
);

module.exports = router;
