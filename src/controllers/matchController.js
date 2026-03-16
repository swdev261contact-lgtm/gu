const Match = require('../models/Match');
const Poule = require('../models/Poule');
const Competition = require('../models/Competition');
const { getPagination, getPaginationData } = require('../utils/pagination');

exports.getMatchs = async (req, res, next) => {
  try {
    const { page, limit, competition, phase, statut, poule } = req.query;
    const { skip, limit: limitNumber } = getPagination(page, limit);

    let query = {};

    if (competition) {
      query.competition = competition;
    }

    if (phase) {
      query.phase = phase;
    }

    if (statut) {
      query.statut = statut;
    }

    if (poule) {
      query.poule = poule;
    }

    const total = await Match.countDocuments(query);
    const matchs = await Match.find(query)
      .populate('competition', 'nomEvenement ville date')
      .populate('poule', 'numero')
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .skip(skip)
      .limit(limitNumber)
      .sort({ phase: 1, numeroMatch: 1 });

    const pagination = getPaginationData(total, page, limit);

    res.status(200).json({
      success: true,
      count: matchs.length,
      pagination,
      data: matchs
    });
  } catch (error) {
    next(error);
  }
};

exports.getMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('competition', 'nomEvenement ville date')
      .populate('poule', 'numero')
      .populate('joueur1', 'nom prenom categorie clubs')
      .populate('joueur2', 'nom prenom categorie clubs')
      .populate('vainqueur', 'nom prenom');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      data: match
    });
  } catch (error) {
    next(error);
  }
};

exports.updateMatch = async (req, res, next) => {
  try {
    const { score1, score2, statut, dateHeureDebut, dateHeureFin } = req.body;

    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match non trouvé'
      });
    }

    const competition = await Competition.findById(match.competition);

    if (req.user.role === 'club' && competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    if (score1 !== undefined) match.score1 = score1;
    if (score2 !== undefined) match.score2 = score2;
    if (statut) match.statut = statut;
    if (dateHeureDebut) match.dateHeureDebut = dateHeureDebut;
    if (dateHeureFin) match.dateHeureFin = dateHeureFin;

    if (statut === 'terminé' && score1 !== undefined && score2 !== undefined) {
      if (score1 > score2) {
        match.vainqueur = match.joueur1;
      } else if (score2 > score1) {
        match.vainqueur = match.joueur2;
      }
    }

    await match.save();

    const updatedMatch = await Match.findById(match._id)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .populate('poule', 'numero');

    res.status(200).json({
      success: true,
      message: 'Match mis à jour avec succès',
      data: updatedMatch
    });
  } catch (error) {
    next(error);
  }
};

exports.getMatchsByCompetition = async (req, res, next) => {
  try {
    const { phase, statut } = req.query;

    let query = { competition: req.params.competitionId };

    if (phase) {
      query.phase = phase;
    }

    if (statut) {
      query.statut = statut;
    }

    const matchs = await Match.find(query)
      .populate('poule', 'numero')
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .sort({ phase: 1, numeroMatch: 1 });

    res.status(200).json({
      success: true,
      count: matchs.length,
      data: matchs
    });
  } catch (error) {
    next(error);
  }
};

exports.getClassementPoule = async (req, res, next) => {
  try {
    const poule = await Poule.findById(req.params.pouleId).populate('participants', 'nom prenom');

    if (!poule) {
      return res.status(404).json({
        success: false,
        message: 'Poule non trouvée'
      });
    }

    const matchs = await Match.find({
      poule: req.params.pouleId,
      statut: 'terminé'
    });

    const classement = {};
    poule.participants.forEach(participant => {
      classement[participant._id.toString()] = {
        joueur: participant,
        matchsJoues: 0,
        victoires: 0,
        defaites: 0,
        pointsPour: 0,
        pointsContre: 0,
        difference: 0,
        points: 0
      };
    });

    matchs.forEach(match => {
      const id1 = match.joueur1.toString();
      const id2 = match.joueur2.toString();

      if (classement[id1]) {
        classement[id1].matchsJoues++;
        classement[id1].pointsPour += match.score1;
        classement[id1].pointsContre += match.score2;

        if (match.score1 > match.score2) {
          classement[id1].victoires++;
          classement[id1].points += 2;
        } else {
          classement[id1].defaites++;
        }
      }

      if (classement[id2]) {
        classement[id2].matchsJoues++;
        classement[id2].pointsPour += match.score2;
        classement[id2].pointsContre += match.score1;

        if (match.score2 > match.score1) {
          classement[id2].victoires++;
          classement[id2].points += 2;
        } else {
          classement[id2].defaites++;
        }
      }
    });

    Object.values(classement).forEach(stats => {
      stats.difference = stats.pointsPour - stats.pointsContre;
    });

    const classementArray = Object.values(classement).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.difference !== a.difference) return b.difference - a.difference;
      return b.pointsPour - a.pointsPour;
    });

    res.status(200).json({
      success: true,
      data: {
        poule: {
          id: poule._id,
          numero: poule.numero
        },
        classement: classementArray
      }
    });
  } catch (error) {
    next(error);
  }
};
