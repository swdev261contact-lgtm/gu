const Poule = require('../models/Poule');
const Match = require('../models/Match');
const Inscription = require('../models/Inscription');
const Competition = require('../models/Competition');
const {
  generatePoules,
  generateMatchsPoule,
  generateTableauFinal,
  determinePhaseEliminatoire
} = require('../utils/pouleGenerator');

exports.generatePoulesForCompetition = async (req, res, next) => {
  try {
    const { competitionId, categorie } = req.body;

    const competition = await Competition.findById(competitionId);

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    if (req.user.role === 'club' && competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    if (competition.formatPoules === 'aucun') {
      return res.status(400).json({
        success: false,
        message: 'Format de poules non défini pour cette compétition'
      });
    }

    const inscriptions = await Inscription.find({
      competition: competitionId,
      categorieInscrite: categorie,
      statut: 'confirmée'
    }).populate('joueur', 'nom prenom');

    if (inscriptions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucun participant confirmé pour cette catégorie'
      });
    }

    const formatNum = parseInt(competition.formatPoules);
    if (inscriptions.length % formatNum !== 0) {
      return res.status(400).json({
        success: false,
        message: `Le nombre de participants (${inscriptions.length}) doit être divisible par ${formatNum}`
      });
    }

    await Poule.deleteMany({ competition: competitionId, categorie });
    await Match.deleteMany({ competition: competitionId, phase: 'poules' });

    const participants = inscriptions.map(insc => insc.joueur._id);
    const poulesParticipants = generatePoules(participants, competition.formatPoules);

    const poulesCreees = [];
    const tousLesMatchs = [];

    for (let i = 0; i < poulesParticipants.length; i++) {
      const poule = await Poule.create({
        competition: competitionId,
        categorie,
        numero: i + 1,
        participants: poulesParticipants[i],
        statut: 'en attente'
      });

      poulesCreees.push(poule);

      const matchsPoule = generateMatchsPoule(poulesParticipants[i], poule._id, i + 1);

      for (const matchData of matchsPoule) {
        const match = await Match.create({
          competition: competitionId,
          poule: poule._id,
          phase: 'poules',
          joueur1: matchData.joueur1,
          joueur2: matchData.joueur2,
          numeroMatch: matchData.numeroMatch,
          statut: 'à venir'
        });
        tousLesMatchs.push(match);
      }

      poule.matchs = tousLesMatchs.filter(m => m.poule.toString() === poule._id.toString()).map(m => m._id);
      await poule.save();

      for (const participantId of poulesParticipants[i]) {
        await Inscription.findOneAndUpdate(
          { competition: competitionId, joueur: participantId },
          { poule: poule._id }
        );
      }
    }

    const poulesPopulated = await Poule.find({
      competition: competitionId,
      categorie
    })
      .populate('participants', 'nom prenom')
      .populate({
        path: 'matchs',
        populate: [
          { path: 'joueur1', select: 'nom prenom' },
          { path: 'joueur2', select: 'nom prenom' }
        ]
      });

    res.status(201).json({
      success: true,
      message: 'Poules et matchs générés avec succès',
      data: {
        nombrePoules: poulesCreees.length,
        participantsParPoule: formatNum,
        totalMatchs: tousLesMatchs.length,
        poules: poulesPopulated
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getPoulesByCompetition = async (req, res, next) => {
  try {
    const { categorie } = req.query;

    let query = { competition: req.params.competitionId };

    if (categorie) {
      query.categorie = categorie;
    }

    const poules = await Poule.find(query)
      .populate('participants', 'nom prenom categorie')
      .populate({
        path: 'matchs',
        populate: [
          { path: 'joueur1', select: 'nom prenom' },
          { path: 'joueur2', select: 'nom prenom' },
          { path: 'vainqueur', select: 'nom prenom' }
        ]
      })
      .sort({ categorie: 1, numero: 1 });

    res.status(200).json({
      success: true,
      count: poules.length,
      data: poules
    });
  } catch (error) {
    next(error);
  }
};

exports.getPoule = async (req, res, next) => {
  try {
    const poule = await Poule.findById(req.params.id)
      .populate('participants', 'nom prenom categorie clubs')
      .populate('competition', 'nomEvenement ville date')
      .populate({
        path: 'matchs',
        populate: [
          { path: 'joueur1', select: 'nom prenom' },
          { path: 'joueur2', select: 'nom prenom' },
          { path: 'vainqueur', select: 'nom prenom' }
        ]
      });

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

    if (!qualifies || !Array.isArray(qualifies) || qualifies.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Liste des qualifiés requise'
      });
    }

    if (![2, 4, 8, 16].includes(qualifies.length)) {
      return res.status(400).json({
        success: false,
        message: 'Le nombre de qualifiés doit être 2, 4, 8 ou 16'
      });
    }

    const competition = await Competition.findById(competitionId);

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    if (req.user.role === 'club' && competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    const phase = determinePhaseEliminatoire(qualifies.length);

    await Match.deleteMany({
      competition: competitionId,
      phase: { $in: ['huitiemes', 'quarts', 'demi-finales', 'finale', 'petite-finale'] }
    });

    const matchsData = generateTableauFinal(qualifies, phase);

    const matchsCrees = [];
    for (const matchData of matchsData) {
      const match = await Match.create({
        competition: competitionId,
        phase: matchData.phase,
        joueur1: matchData.joueur1,
        joueur2: matchData.joueur2,
        numeroMatch: matchData.numeroMatch,
        statut: 'à venir'
      });
      matchsCrees.push(match);
    }

    const matchsPopulated = await Match.find({
      _id: { $in: matchsCrees.map(m => m._id) }
    })
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .sort({ numeroMatch: 1 });

    res.status(201).json({
      success: true,
      message: 'Tableau final généré avec succès',
      data: {
        phase,
        nombreMatchs: matchsCrees.length,
        matchs: matchsPopulated
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePoules = async (req, res, next) => {
  try {
    const { competitionId, categorie } = req.body;

    const competition = await Competition.findById(competitionId);

    if (!competition) {
      return res.status(404).json({
        success: false,
        message: 'Compétition non trouvée'
      });
    }

    if (req.user.role === 'club' && competition.clubOrganisateur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    await Poule.deleteMany({ competition: competitionId, categorie });
    await Match.deleteMany({ competition: competitionId, phase: 'poules' });

    await Inscription.updateMany(
      { competition: competitionId, categorieInscrite: categorie },
      { $unset: { poule: 1 } }
    );

    res.status(200).json({
      success: true,
      message: 'Poules et matchs supprimés avec succès'
    });
  } catch (error) {
    next(error);
  }
};
