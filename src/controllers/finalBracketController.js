const FinalBracketGenerator = require('../utils/finalBracketGenerator');
const PointsCalculator = require('../utils/pointsCalculator');
const Match = require('../models/Match');
const Competition = require('../models/Competition');

exports.generateFinalBracket = async (req, res, next) => {
  try {
    const { competitionId, categorie, systemType } = req.body;

    if (!competitionId || !categorie) {
      return res.status(400).json({
        success: false,
        message: 'competitionId et categorie sont requis'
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
        message: 'Non autorisé pour cette compétition'
      });
    }

    const bracketSystem = systemType || 'douze';

    const bracket = await FinalBracketGenerator.generateFromPools(
      competitionId,
      categorie,
      bracketSystem
    );

    res.status(201).json({
      success: true,
      message: `Bracket ${bracketSystem} généré avec ${bracket.nombreQualifies} qualifiés`,
      data: bracket
    });
  } catch (error) {
    next(error);
  }
};

exports.getBracketStatus = async (req, res, next) => {
  try {
    const { competitionId, categorie, phase } = req.query;

    if (!competitionId || !categorie) {
      return res.status(400).json({
        success: false,
        message: 'competitionId et categorie sont requis'
      });
    }

    let query = {
      competition: competitionId,
      categorie,
      $ne: { phase: 'poules' }
    };

    if (phase) {
      query.phase = phase;
    }

    const matches = await Match.find(query)
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom')
      .sort({ phase: 1, numeroMatch: 1 });

    const status = {
      total: matches.length,
      completed: matches.filter((m) => m.statut === 'terminé').length,
      inProgress: matches.filter((m) => m.statut === 'en cours').length,
      pending: matches.filter((m) => m.statut === 'à venir').length,
      competitionId,
      categorie,
      matches: matches.map((m) => ({
        id: m._id,
        phase: m.phase,
        joueur1: m.joueur1?.nom + ' ' + m.joueur1?.prenom,
        joueur2: m.joueur2?.nom + ' ' + m.joueur2?.prenom,
        score1: m.score1,
        score2: m.score2,
        vainqueur: m.vainqueur ? m.vainqueur.nom + ' ' + m.vainqueur.prenom : null,
        statut: m.statut,
        numeroMatch: m.numeroMatch
      }))
    };

    res.status(200).json({
      success: true,
      data: status
    });
  } catch (error) {
    next(error);
  }
};

exports.getSystemDescription = async (req, res, next) => {
  try {
    const { systemType } = req.query;

    const systems = {
      douze: FinalBracketGenerator.getSystemDescription('douze'),
      '4/3/2': FinalBracketGenerator.getSystemDescription('4/3/2'),
      '8/4/2': FinalBracketGenerator.getSystemDescription('8/4/2'),
      '16/8/4': FinalBracketGenerator.getSystemDescription('16/8/4')
    };

    if (systemType && systems[systemType]) {
      return res.status(200).json({
        success: true,
        data: systems[systemType]
      });
    }

    res.status(200).json({
      success: true,
      data: systems
    });
  } catch (error) {
    next(error);
  }
};

exports.getPointsFormula = async (req, res, next) => {
  try {
    const formula = PointsCalculator.getFormula();
    const bareme = PointsCalculator.DAVID_BAREME;

    res.status(200).json({
      success: true,
      data: {
        formula,
        bareme,
        baremeDescription: PointsCalculator.getBaremeDescription('standard'),
        allBaremes: {
          standard: PointsCalculator.getBaremeDescription('standard'),
          intensif: PointsCalculator.getBaremeDescription('intensif'),
          egalitaire: PointsCalculator.getBaremeDescription('egalitaire')
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.simulatePoints = async (req, res, next) => {
  try {
    const { position, phases } = req.body;

    if (!position) {
      return res.status(400).json({
        success: false,
        message: 'position est requise (1, 2, 3, ou 4)'
      });
    }

    const pointsPodium = PointsCalculator.calculatePointsPodium(position);

    let pointsPhases = 0;
    const phaseDetails = {};

    if (phases && typeof phases === 'object') {
      for (const [phase, played] of Object.entries(phases)) {
        const pts = PointsCalculator.calculatePointsPhase(phase);
        if (played) {
          pointsPhases += pts;
          phaseDetails[phase] = pts;
        }
      }
    }

    const totalPoints = pointsPodium + pointsPhases;

    res.status(200).json({
      success: true,
      data: {
        position,
        pointsPodium,
        phases: phaseDetails,
        pointsPhases,
        totalPoints,
        simulation: {
          message: `Joueur classé ${position}${position === 1 ? 'er' : 'e'} avec phases : ${Object.keys(phaseDetails).join(', ') || 'aucune'}`
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.analyzeQualification = async (req, res, next) => {
  try {
    const { competitionId, categorie, systemType } = req.query;

    if (!competitionId || !categorie) {
      return res.status(400).json({
        success: false,
        message: 'competitionId et categorie sont requis'
      });
    }

    const systemDesc = FinalBracketGenerator.getSystemDescription(systemType || 'douze');
    const maxQualifiers = systemDesc.maxParticipants;

    res.status(200).json({
      success: true,
      data: {
        system: systemType || 'douze',
        description: systemDesc,
        maxQualifiers,
        criteresQualification: {
          premier: 'Vainqueur de poule',
          deuxieme: 'Deuxième de poule (si système DOUZE)',
          tiebreak: [
            'Points de victoire (2 par victoire)',
            'Différentiel (pointsPour - pointsContre)',
            'Points marqués'
          ]
        },
        pointsDisputes: PointsCalculator.getPointsDistribution(maxQualifiers, 'david')
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getFinalResults = async (req, res, next) => {
  try {
    const { competitionId, categorie } = req.query;

    if (!competitionId || !categorie) {
      return res.status(400).json({
        success: false,
        message: 'competitionId et categorie sont requis'
      });
    }

    const finalMatches = await Match.findOne({
      competition: competitionId,
      phase: 'finale',
      statut: 'terminé'
    })
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom');

    const smallFinalMatches = await Match.findOne({
      competition: competitionId,
      phase: 'petite-finale',
      statut: 'terminé'
    })
      .populate('joueur1', 'nom prenom')
      .populate('joueur2', 'nom prenom')
      .populate('vainqueur', 'nom prenom');

    const podium = {
      competitionId,
      categorie,
      premier: null,
      deuxieme: null,
      troisieme: null,
      quatrieme: null
    };

    if (finalMatches) {
      podium.premier = finalMatches.vainqueur ?
        `${finalMatches.vainqueur.prenom} ${finalMatches.vainqueur.nom}` :
        null;
      podium.deuxieme = !finalMatches.vainqueur
        ? (finalMatches.joueur1 ? `${finalMatches.joueur1.prenom} ${finalMatches.joueur1.nom}` : null)
        : (finalMatches.joueur2 ? `${finalMatches.joueur2.prenom} ${finalMatches.joueur2.nom}` : null);
    }

    if (smallFinalMatches) {
      podium.troisieme = smallFinalMatches.vainqueur
        ? `${smallFinalMatches.vainqueur.prenom} ${smallFinalMatches.vainqueur.nom}`
        : null;
      podium.quatrieme = !smallFinalMatches.vainqueur
        ? (smallFinalMatches.joueur1 ? `${smallFinalMatches.joueur1.prenom} ${smallFinalMatches.joueur1.nom}` : null)
        : (smallFinalMatches.joueur2 ? `${smallFinalMatches.joueur2.prenom} ${smallFinalMatches.joueur2.nom}` : null);
    }

    res.status(200).json({
      success: true,
      data: podium
    });
  } catch (error) {
    next(error);
  }
};
