const Inscription = require('../models/Inscription');
const Competition = require('../models/Competition');
const { getPagination, getPaginationData } = require('../utils/pagination');
const InscriptionManager = require('../utils/inscriptionManager');

exports.createInscription = async (req, res, next) => {
  try {
    const { competitionId, categorieInscrite, partenaire } = req.body;

    const competition = await Competition.findById(competitionId);

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    const categorieData = competition.categories[categorieInscrite];

    if (!categorieData || !categorieData.active) {
      return res.status(400).json({
        success: false,
        message: 'Cette catégorie n\'est pas disponible pour cette compétition'
      });
    }

    const pecoExists = await InscriptionManager.checkPECORule(req.user._id, competitionId);

    if (pecoExists) {
      return res.status(400).json({
        success: false,
        message: 'Vous êtes déjà inscrit à cette compétition (Règle PÉCO: 1 inscription par joueur maximum)'
      });
    }

    const { inscription, statut, positionListeAttente, messageRetour } =
      await InscriptionManager.addInscription(
        competition,
        req.user._id,
        categorieInscrite,
        partenaire
      );

    const populatedInscription = await Inscription.findById(inscription._id)
      .populate('competition', 'nomEvenement ville date categories')
      .populate('joueur', 'nom prenom email')
      .populate('partenaire', 'nom prenom email');

    res.status(201).json({
      success: true,
      message: messageRetour,
      data: populatedInscription
    });
  } catch (error) {
    next(error);
  }
};

exports.getInscriptions = async (req, res, next) => {
  try {
    const { page, limit, competitionId } = req.query;
    const { skip, limit: limitNumber } = getPagination(page, limit);

    let query = {};

    if (competitionId) {
      query.competition = competitionId;
    }

    if (req.user.role === 'joueur') {
      query.joueur = req.user._id;
    }

    const total = await Inscription.countDocuments(query);
    const inscriptions = await Inscription.find(query)
      .populate('competition', 'nomEvenement ville date statut')
      .populate('joueur', 'nom prenom email categorie')
      .populate('partenaire', 'nom prenom email')
      .skip(skip)
      .limit(limitNumber)
      .sort({ createdAt: -1 });

    const pagination = getPaginationData(total, page, limit);

    res.status(200).json({
      success: true,
      count: inscriptions.length,
      pagination,
      data: inscriptions
    });
  } catch (error) {
    next(error);
  }
};

exports.getInscription = async (req, res, next) => {
  try {
    const inscription = await Inscription.findById(req.params.id)
      .populate('competition', 'nomEvenement ville date statut')
      .populate('joueur', 'nom prenom email categorie')
      .populate('partenaire', 'nom prenom email');

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: 'Inscription non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      data: inscription
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelInscription = async (req, res, next) => {
  try {
    const inscription = await Inscription.findById(req.params.id);

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: 'Inscription non trouvée'
      });
    }

    if (req.user.role === 'joueur' && inscription.joueur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à annuler cette inscription'
      });
    }

    const canceledInscription = await InscriptionManager.cancelInscription(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Inscription annulée avec succès',
      data: canceledInscription
    });
  } catch (error) {
    next(error);
  }
};

exports.getCompetitionParticipants = async (req, res, next) => {
  try {
    const { page, limit, categorie } = req.query;
    const { skip, limit: limitNumber } = getPagination(page, limit);

    let query = {
      competition: req.params.competitionId,
      statut: 'confirmée'
    };

    if (categorie) {
      query.categorieInscrite = categorie;
    }

    const total = await Inscription.countDocuments(query);
    const participants = await Inscription.find(query)
      .populate('joueur', 'nom prenom categorie clubs')
      .populate('partenaire', 'nom prenom categorie')
      .skip(skip)
      .limit(limitNumber)
      .sort({ dateInscription: 1 });

    const pagination = getPaginationData(total, page, limit);

    res.status(200).json({
      success: true,
      count: participants.length,
      pagination,
      data: participants
    });
  } catch (error) {
    next(error);
  }
};

exports.getInscriptionStats = async (req, res, next) => {
  try {
    const { competitionId, categorie } = req.query;

    if (!competitionId) {
      return res.status(400).json({
        success: false,
        message: 'competitionId est requis'
      });
    }

    const competition = await Competition.findById(competitionId);

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    let stats = {};

    if (categorie) {
      const { confirmed, waitlist } = await InscriptionManager.getInscriptionStats(
        competitionId,
        categorie
      );

      stats[categorie] = {
        inscrits: confirmed,
        listeAttente: waitlist,
        quota: competition.categories[categorie].quota,
        disponible: Math.max(0, competition.categories[categorie].quota - confirmed)
      };
    } else {
      for (const cat of Object.keys(competition.categories)) {
        const { confirmed, waitlist } = await InscriptionManager.getInscriptionStats(
          competitionId,
          cat
        );

        stats[cat] = {
          inscrits: confirmed,
          listeAttente: waitlist,
          quota: competition.categories[cat].quota,
          disponible: Math.max(0, competition.categories[cat].quota - confirmed)
        };
      }
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
