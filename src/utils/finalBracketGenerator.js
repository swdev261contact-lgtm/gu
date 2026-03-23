const Match = require('../models/Match');
const Poule = require('../models/Poule');
const PointsCalculator = require('./pointsCalculator');

class FinalBracketGenerator {
  static async generateFromPools(competitionId, categorie, systemType = 'douze') {
    const poules = await Poule.find({
      competition: competitionId,
      categorie
    }).populate('participants');

    if (poules.length === 0) {
      throw new Error('Aucune poule trouvée pour cette catégorie');
    }

    const qualifiers = await this.extractQualifiersFromPools(poules, systemType);

    if (qualifiers.length === 0) {
      throw new Error('Aucun qualifié extrait des poules');
    }

    const bracket = await this.generateBracketFromQualifiers(
      competitionId,
      categorie,
      qualifiers,
      systemType
    );

    return {
      systemType,
      nombreQualifies: qualifiers.length,
      qualifiers,
      bracket,
      createdAt: new Date()
    };
  }

  static async extractQualifiersFromPools(poules, systemType = 'douze') {
    const qualifiers = [];
    const qualifiersByPosition = {};

    for (const poule of poules) {
      const matchs = await Match.find({
        poule: poule._id,
        statut: 'terminé'
      });

      const classement = await this.calculatePoolRanking(poule, matchs);

      const qualifiersInPool = this.getQualifiersPerPool(classement, systemType);

      qualifiersInPool.forEach((qual) => {
        const key = qual.position;
        if (!qualifiersByPosition[key]) {
          qualifiersByPosition[key] = [];
        }
        qualifiersByPosition[key].push(qual);
      });
    }

    const sortedPositions = Object.keys(qualifiersByPosition)
      .sort((a, b) => parseInt(a) - parseInt(b));

    for (const position of sortedPositions) {
      const joueurs = qualifiersByPosition[position];

      joueurs.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.differentiel !== a.differentiel) return b.differentiel - a.differentiel;
        return b.pointsPour - a.pointsPour;
      });

      qualifiers.push(...joueurs);
    }

    return qualifiers.slice(0, this.getMaxQualifiersForSystem(systemType));
  }

  static getQualifiersPerPool(classement, systemType = 'douze') {
    let numberOfQualifiers = 1;

    if (systemType === 'douze' && classement.length >= 4) {
      numberOfQualifiers = 2;
    } else if (systemType === '4/3/2') {
      if (classement.length >= 8) numberOfQualifiers = 2;
      else if (classement.length >= 4) numberOfQualifiers = 1;
    }

    return classement
      .slice(0, numberOfQualifiers)
      .map((item, idx) => ({
        position: idx + 1,
        joueurId: item.joueurId,
        points: item.points,
        victoires: item.victoires,
        pointsPour: item.pointsPour,
        pointsContre: item.pointsContre,
        differentiel: item.differentiel
      }));
  }

  static getMaxQualifiersForSystem(systemType) {
    const maxQualifiers = {
      douze: 12,
      '4/3/2': 8,
      '8/4/2': 8,
      '16/8/4': 16
    };

    return maxQualifiers[systemType] || 8;
  }

  static async calculatePoolRanking(poule, matchs) {
    const classement = {};

    poule.participants.forEach((joueurId) => {
      classement[joueurId.toString()] = {
        joueurId,
        victoires: 0,
        pointsPour: 0,
        pointsContre: 0
      };
    });

    matchs.forEach((match) => {
      const j1Str = match.joueur1.toString();
      const j2Str = match.joueur2.toString();

      if (classement[j1Str]) {
        classement[j1Str].pointsPour += match.score1 || 0;
        classement[j1Str].pointsContre += match.score2 || 0;

        if (match.score1 > match.score2) {
          classement[j1Str].victoires += 1;
        }
      }

      if (classement[j2Str]) {
        classement[j2Str].pointsPour += match.score2 || 0;
        classement[j2Str].pointsContre += match.score1 || 0;

        if (match.score2 > match.score1) {
          classement[j2Str].victoires += 1;
        }
      }
    });

    return Object.values(classement)
      .map((item) => ({
        ...item,
        points: item.victoires * 2,
        differentiel: item.pointsPour - item.pointsContre
      }))
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.differentiel !== a.differentiel) return b.differentiel - a.differentiel;
        return b.pointsPour - a.pointsPour;
      });
  }

  static async generateBracketFromQualifiers(
    competitionId,
    categorie,
    qualifiers,
    systemType = 'douze'
  ) {
    const structure = this.getBracketStructure(qualifiers.length, systemType);

    if (structure.phases.length === 0) {
      throw new Error('Impossible de générer un bracket pour ce nombre de qualifiés');
    }

    const bracket = {
      systemType,
      nombreQualifies: qualifiers.length,
      structure,
      phases: [],
      totalMatches: 0
    };

    let currentParticipants = qualifiers.map((q) => q.joueurId);

    for (const phase of structure.phases) {
      const phaseMatches = [];
      let numeroMatch = 1;

      for (let i = 0; i < currentParticipants.length; i += 2) {
        if (i + 1 < currentParticipants.length) {
          const match = await Match.create({
            competition: competitionId,
            joueur1: currentParticipants[i],
            joueur2: currentParticipants[i + 1],
            phase: phase.name,
            statut: 'à venir',
            numeroMatch,
            dateHeureDebut: null
          });

          phaseMatches.push({
            matchId: match._id,
            joueur1: currentParticipants[i],
            joueur2: currentParticipants[i + 1],
            score1: null,
            score2: null,
            numeroMatch
          });

          numeroMatch++;
        }
      }

      bracket.phases.push({
        name: phase.name,
        ordre: phase.ordre,
        nombreParticipants: currentParticipants.length,
        nombreMatchs: phaseMatches.length,
        matches: phaseMatches
      });

      bracket.totalMatches += phaseMatches.length;

      currentParticipants = phaseMatches.map((_, idx) => `match_${idx}`);
    }

    return bracket;
  }

  static getBracketStructure(nombreQualifies, systemType = 'douze') {
    const structures = {
      douze: {
        4: {
          phases: [
            { name: 'demi-finales', ordre: 1, participants: 4 },
            { name: 'finale', ordre: 2, participants: 2 },
            { name: 'petite-finale', ordre: 2, participants: 2 }
          ]
        },
        8: {
          phases: [
            { name: 'quarts', ordre: 1, participants: 8 },
            { name: 'demi-finales', ordre: 2, participants: 4 },
            { name: 'finale', ordre: 3, participants: 2 },
            { name: 'petite-finale', ordre: 3, participants: 2 }
          ]
        },
        12: {
          phases: [
            { name: 'quarts', ordre: 1, participants: 12 },
            { name: 'demi-finales', ordre: 2, participants: 4 },
            { name: 'finale', ordre: 3, participants: 2 },
            { name: 'petite-finale', ordre: 3, participants: 2 }
          ]
        },
        16: {
          phases: [
            { name: 'huitiemes', ordre: 1, participants: 16 },
            { name: 'quarts', ordre: 2, participants: 8 },
            { name: 'demi-finales', ordre: 3, participants: 4 },
            { name: 'finale', ordre: 4, participants: 2 },
            { name: 'petite-finale', ordre: 4, participants: 2 }
          ]
        }
      },
      '4/3/2': {
        2: {
          phases: [
            { name: 'finale', ordre: 1, participants: 2 }
          ]
        },
        4: {
          phases: [
            { name: 'demi-finales', ordre: 1, participants: 4 },
            { name: 'finale', ordre: 2, participants: 2 },
            { name: 'petite-finale', ordre: 2, participants: 2 }
          ]
        },
        8: {
          phases: [
            { name: 'quarts', ordre: 1, participants: 8 },
            { name: 'demi-finales', ordre: 2, participants: 4 },
            { name: 'finale', ordre: 3, participants: 2 },
            { name: 'petite-finale', ordre: 3, participants: 2 }
          ]
        },
        16: {
          phases: [
            { name: 'huitiemes', ordre: 1, participants: 16 },
            { name: 'quarts', ordre: 2, participants: 8 },
            { name: 'demi-finales', ordre: 3, participants: 4 },
            { name: 'finale', ordre: 4, participants: 2 },
            { name: 'petite-finale', ordre: 4, participants: 2 }
          ]
        }
      }
    };

    const systemStructures = structures[systemType] || structures.douze;

    const closest = Object.keys(systemStructures)
      .map((num) => parseInt(num))
      .sort((a, b) => Math.abs(a - nombreQualifies) - Math.abs(b - nombreQualifies))[0];

    const structureData = systemStructures[closest];

    return {
      systemType,
      nombreQualifies,
      nombreClosest: closest,
      phases: structureData.phases
    };
  }

  static async getFinalBracketStatus(matchIds) {
    const matches = await Match.find({
      _id: { $in: matchIds }
    }).populate('joueur1 joueur2 vainqueur');

    const status = {
      total: matches.length,
      played: 0,
      remaining: 0,
      details: []
    };

    matches.forEach((match) => {
      if (match.statut === 'terminé') {
        status.played++;
      } else {
        status.remaining++;
      }

      status.details.push({
        matchId: match._id,
        phase: match.phase,
        joueur1: match.joueur1?.nom,
        joueur2: match.joueur2?.nom,
        score1: match.score1,
        score2: match.score2,
        vainqueur: match.vainqueur?.nom || null,
        statut: match.statut
      });
    });

    return status;
  }

  static getSystemDescription(systemType = 'douze') {
    const descriptions = {
      douze: {
        nom: 'Système DOUZE',
        description: '12 qualifiés maximum : 1er + 2e de chaque poule (max 6 poules)',
        phases: ['quarts', 'demi-finales', 'finale', 'petite-finale'],
        maxParticipants: 12,
        avantages: [
          'Équitable pour tous les gagnants de poule',
          'Permet les 2e qualifiés',
          'Flexible selon nombre de poules',
          'Format standard DAVID'
        ]
      },
      '4/3/2': {
        nom: 'Système 4/3/2',
        description: 'Progressif : 4 pour huitièmes, 3 pour quarts, 2 pour demi-finales',
        phases: ['huitiemes', 'quarts', 'demi-finales', 'finale', 'petite-finale'],
        maxParticipants: 16,
        avantages: [
          'Progression naturelle',
          'Beaucoup de matchs en phases finales',
          'Permet beaucoup de participants',
          'Format pour grands compétitions'
        ]
      },
      '8/4/2': {
        nom: 'Système 8/4/2',
        description: '8 pour quarts, 4 pour demi-finales, 2 pour finale',
        phases: ['quarts', 'demi-finales', 'finale', 'petite-finale'],
        maxParticipants: 8,
        avantages: [
          'Format équilibré',
          'Nombre moyen de participants',
          'Progression claire',
          'Adapté aux compétitions régionales'
        ]
      },
      '16/8/4': {
        nom: 'Système 16/8/4',
        description: '16 pour huitièmes, 8 pour quarts, 4 pour demi-finales',
        phases: ['huitiemes', 'quarts', 'demi-finales', 'finale', 'petite-finale'],
        maxParticipants: 16,
        avantages: [
          'Maximum de participants',
          'Beaucoup de phases',
          'Format pour très grands tournois',
          'Beaucoup de matchs'
        ]
      }
    };

    return descriptions[systemType] || descriptions.douze;
  }
}

module.exports = FinalBracketGenerator;
