const Match = require('../models/Match');
const Poule = require('../models/Poule');
const Competition = require('../models/Competition');
const { getPagination, getPaginationData } = require('../utils/pagination');
const PouleGenerator = require('../utils/pouleGenerator');

exports.createMatch = async (req, res, next) => {
  try {
    const {
      competition,
      poule,
      joueur1,
      joueur2,
      phase,
      statut,
      numeroMatch,
      dateHeureDebut
    } = req.body;

    const comp = await Competition.findById(competition);

    if (!comp) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    if (req.user.role === 'club' && comp.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à créer un match pour cette compétition'
      });
    }

    const match = await Match.create({
      competition,
      poule,
      joueur1,
      joueur2,
      phase: phase || 'poules',
      statut: statut || 'à venir',
      numeroMatch,
      dateHeureDebut
    });

    const populated = await Match.findById(match._id)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('competition', 'nomEvenement')
      .populate('poule');

    res.status(201).json({
      success: true,
      message: 'Match créé avec succès',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

exports.getMatchs = async (req, res, next) => {
  try {
    const { page, limit, competition, phase, statut, poule } = req.query;
    const { skip, limit: limitNumber } = getPagination(page, limit);

    let query = {};

    if (competition) query.competition = competition;
    if (phase) query.phase = phase;
    if (statut) query.statut = statut;
    if (poule) query.poule = poule;

    const total = await Match.countDocuments(query);
    const matchs = await Match.find(query)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .populate('competition', 'nomEvenement ville date')
      .skip(skip)
      .limit(limitNumber)
      .sort({ numeroMatch: 1 });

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

exports.getMatchsByCompetition = async (req, res, next) => {
  try {
    const { phase, statut } = req.query;

    let query = { competition: req.params.competitionId };

    if (phase) query.phase = phase;
    if (statut) query.statut = statut;

    const matchs = await Match.find(query)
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

exports.getMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('joueur1', 'nom prenom email')
      .populate('joueur2', 'nom prenom email')
      .populate('vainqueur', 'nom prenom')
      .populate('competition', 'nomEvenement')
      .populate('poule');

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
    const { score1, score2, statut, dateHeureDebut, dateHeureFin, numeroMatch } = req.body;

    const match = await Match.findById(req.params.id).populate('competition');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match non trouvé'
      });
    }

    if (req.user.role === 'club' && match.competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier ce match'
      });
    }

    if (typeof score1 !== 'undefined') match.score1 = score1;
    if (typeof score2 !== 'undefined') match.score2 = score2;
    if (statut) match.statut = statut;
    if (dateHeureDebut) match.dateHeureDebut = dateHeureDebut;
    if (dateHeureFin) match.dateHeureFin = dateHeureFin;
    if (numeroMatch) match.numeroMatch = numeroMatch;

    if (score1 !== undefined && score2 !== undefined) {
      if (score1 > score2) {
        match.vainqueur = match.joueur1;
      } else if (score2 > score1) {
        match.vainqueur = match.joueur2;
      } else {
        match.vainqueur = null;
      }

      if (statut === 'terminé' || (score1 > 0 || score2 > 0)) {
        if (!match.dateHeureDebut && !dateHeureDebut) {
          match.dateHeureDebut = new Date();
        }
      }
    }

    if (statut === 'terminé' && !match.dateHeureFin && !dateHeureFin) {
      match.dateHeureFin = new Date();
    }

    await match.save();

    const populated = await Match.findById(match._id)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .populate('competition', 'nomEvenement');

    res.status(200).json({
      success: true,
      message: 'Match mis à jour avec succès',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

exports.updateMatchScore = async (req, res, next) => {
  try {
    const { score1, score2 } = req.body;

    if (typeof score1 === 'undefined' || typeof score2 === 'undefined') {
      return res.status(400).json({
        success: false,
        message: 'Les deux scores sont requis'
      });
    }

    const match = await Match.findById(req.params.id).populate('competition');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match non trouvé'
      });
    }

    if (req.user.role === 'club' && match.competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier ce match'
      });
    }

    match.score1 = score1;
    match.score2 = score2;

    if (score1 > score2) {
      match.vainqueur = match.joueur1;
    } else if (score2 > score1) {
      match.vainqueur = match.joueur2;
    } else {
      match.vainqueur = null;
    }

    if (!match.dateHeureDebut) {
      match.dateHeureDebut = new Date();
    }

    if (match.statut === 'à venir') {
      match.statut = 'en cours';
    }

    await match.save();

    const populated = await Match.findById(match._id)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .populate('competition', 'nomEvenement');

    res.status(200).json({
      success: true,
      message: 'Scores mis à jour avec succès',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

exports.updateMatchStatut = async (req, res, next) => {
  try {
    const { statut } = req.body;

    if (!statut) {
      return res.status(400).json({
        success: false,
        message: 'Le statut est requis'
      });
    }

    const match = await Match.findById(req.params.id).populate('competition');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match non trouvé'
      });
    }

    if (req.user.role === 'club' && match.competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier ce match'
      });
    }

    match.statut = statut;

    if (statut === 'en cours' && !match.dateHeureDebut) {
      match.dateHeureDebut = new Date();
    }

    if (statut === 'terminé' && !match.dateHeureFin) {
      match.dateHeureFin = new Date();
    }

    await match.save();

    const populated = await Match.findById(match._id)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .populate('competition', 'nomEvenement');

    res.status(200).json({
      success: true,
      message: 'Statut du match mis à jour avec succès',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id).populate('competition');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match non trouvé'
      });
    }

    if (req.user.role === 'club' && match.competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à supprimer ce match'
      });
    }

    if (match.statut === 'terminé') {
      return res.status(400).json({
        success: false,
        message: 'Un match terminé ne peut pas être supprimé'
      });
    }

    if (match.poule) {
      await Poule.findByIdAndUpdate(
        match.poule,
        { $pull: { matchs: match._id } }
      );
    }

    await Match.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Match supprimé avec succès',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

exports.getPouleClassement = async (req, res, next) => {
  try {
    const poule = await Poule.findById(req.params.pouleId);

    if (!poule) {
      return res.status(404).json({
        success: false,
        message: 'Poule non trouvée'
      });
    }

    const classement = await PouleGenerator.getPouleClassement(req.params.pouleId);

    const Joueur = require('../models/Joueur');

    const classementDetaille = await Promise.all(
      classement.map(async (item) => {
        const joueur = await Joueur.findById(item.joueurId).select('nom prenom');
        return {
          rang: classement.indexOf(item) + 1,
          joueur,
          victoires: item.victoires,
          points: item.points,
          pointsPour: item.pointsPour,
          pointsContre: item.pointsContre,
          differentiel: item.differentiel
        };
      })
    );

    res.status(200).json({
      success: true,
      data: classementDetaille
    });
  } catch (error) {
    next(error);
  }
};
