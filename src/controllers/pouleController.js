const Poule = require('../models/Poule');
const Match = require('../models/Match');
const Competition = require('../models/Competition');
const PouleGenerator = require('../utils/pouleGenerator');
const { getPagination, getPaginationData } = require('../utils/pagination');

exports.generatePoules = async (req, res, next) => {
  try {
    const { competitionId, categorie } = req.body;

    const competition = await Competition.findById(competitionId);

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    const existingPoules = await Poule.find({
      competition: competitionId,
      categorie
    });

    if (existingPoules.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Les poules existent déjà pour cette catégorie'
      });
    }

    const poules = await PouleGenerator.generatePoules(competitionId, categorie);

    res.status(201).json({
      success: true,
      message: `${poules.length} poules générées avec succès`,
      data: poules
    });
  } catch (error) {
    next(error);
  }
};

exports.getPoulesByCompetition = async (req, res, next) => {
  try {
    const { page, limit, categorie } = req.query;
    const { skip, limit: limitNumber } = getPagination(page, limit);

    let query = { competition: req.params.competitionId };

    if (categorie) {
      query.categorie = categorie;
    }

    const total = await Poule.countDocuments(query);
    const poules = await Poule.find(query)
      .populate('participants', 'nom prenom')
      .skip(skip)
      .limit(limitNumber)
      .sort({ numero: 1 });

    const pagination = getPaginationData(total, page, limit);

    res.status(200).json({
      success: true,
      count: poules.length,
      pagination,
      data: poules
    });
  } catch (error) {
    next(error);
  }
};

exports.getPoule = async (req, res, next) => {
  try {
    const poule = await Poule.findById(req.params.id)
      .populate('participants', 'nom prenom email')
      .populate('matchs');

    if (!poule) {
      return res.status(404).json({
        success: false,
        message: 'Poule non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      data: poule
    });
  } catch (error) {
    next(error);
  }
};

exports.generateTableauFinal = async (req, res, next) => {
  try {
    const { competitionId, categorie, qualifies } = req.body;

    if (!Array.isArray(qualifies) || qualifies.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Le tableau des qualifiés est requis et doit être non vide'
      });
    }

    const matchs = await PouleGenerator.generateTableauFinal(
      competitionId,
      categorie,
      qualifies
    );

    res.status(201).json({
      success: true,
      message: `Tableau final généré avec ${matchs.length} matchs`,
      data: matchs
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePoules = async (req, res, next) => {
  try {
    const { competitionId, categorie } = req.body;

    const result = await PouleGenerator.deletePoules(competitionId, categorie);

    res.status(200).json({
      success: true,
      message: 'Poules supprimées avec succès',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

exports.getPouleClassement = async (req, res, next) => {
  try {
    const poule = await Poule.findById(req.params.id);

    if (!poule) {
      return res.status(404).json({
        success: false,
        message: 'Poule non trouvée'
      });
    }

    const classement = await PouleGenerator.getPouleClassement(req.params.id);

    const classementDetaille = await Promise.all(
      classement.map(async (item) => {
        const Joueur = require('../models/Joueur');
        const joueur = await Joueur.findById(item.joueurId).select('nom prenom');
        return {
          joueur,
          ...item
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
