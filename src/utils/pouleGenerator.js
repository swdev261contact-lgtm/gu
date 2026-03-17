const Inscription = require('../models/Inscription');
const Poule = require('../models/Poule');
const Match = require('../models/Match');

class PouleGenerator {
  static async generatePoules(competitionId, categorie) {
    const participants = await Inscription.find({
      competition: competitionId,
      categorieInscrite: categorie,
      statut: 'confirmée'
    }).populate('joueur');

    if (participants.length === 0) {
      throw new Error('Aucun participant confirmé pour cette catégorie');
    }

    const joueurs = participants.map(p => p.joueur);

    const shuffled = this.shuffleArray(joueurs);

    const format = await this.getCompetitionFormat(competitionId);
    const formatNumber = parseInt(format);

    if (shuffled.length % formatNumber !== 0) {
      throw new Error(
        `Le nombre de participants (${shuffled.length}) n'est pas divisible par le format de poule (${formatNumber})`
      );
    }

    const poules = [];
    const nombrePoules = shuffled.length / formatNumber;

    for (let i = 0; i < nombrePoules; i++) {
      const participantsPoule = shuffled.slice(i * formatNumber, (i + 1) * formatNumber);

      const poule = await Poule.create({
        competition: competitionId,
        categorie,
        numero: i + 1,
        participants: participantsPoule.map(j => j._id),
        statut: 'en attente'
      });

      const matchs = this.generateMatchsPoule(
        participantsPoule,
        poule._id,
        competitionId
      );

      const savedMatchs = await Match.insertMany(matchs);
      poule.matchs = savedMatchs.map(m => m._id);
      await poule.save();

      poules.push(poule);
    }

    for (const p of poules) {
      for (const joueurId of p.participants) {
        await Inscription.updateOne(
          { competition: competitionId, joueur: joueurId, statut: 'confirmée' },
          { poule: p._id }
        );
      }
    }

    return poules;
  }

  static generateMatchsPoule(joueurs, pouleId, competitionId) {
    const matchs = [];
    let numeroMatch = 1;

    for (let i = 0; i < joueurs.length; i++) {
      for (let j = i + 1; j < joueurs.length; j++) {
        matchs.push({
          competition: competitionId,
          poule: pouleId,
          joueur1: joueurs[i]._id,
          joueur2: joueurs[j]._id,
          phase: 'poules',
          statut: 'à venir',
          numeroMatch: numeroMatch++
        });
      }
    }

    return matchs;
  }

  static async generateTableauFinal(competitionId, categorie, qualifiés) {
    if (![2, 4, 8, 16].includes(qualifiés.length)) {
      throw new Error('Le nombre de qualifiés doit être 2, 4, 8 ou 16');
    }

    const matchs = [];
    let numeroMatch = 1;

    const phases = this.getPhases(qualifiés.length);

    let participants = qualifiés;

    for (const phase of phases) {
      const roundMatchs = [];

      for (let i = 0; i < participants.length; i += 2) {
        roundMatchs.push({
          competition: competitionId,
          joueur1: participants[i],
          joueur2: participants[i + 1],
          phase,
          statut: 'à venir',
          numeroMatch: numeroMatch++
        });
      }

      const saved = await Match.insertMany(roundMatchs);
      matchs.push(...saved);

      participants = saved.map(m => m._id);
    }

    return matchs;
  }

  static getPhases(nombreQualifies) {
    const phases = [];

    if (nombreQualifies >= 16) phases.push('huitiemes');
    if (nombreQualifies >= 8) phases.push('quarts');
    if (nombreQualifies >= 4) phases.push('demi-finales');
    if (nombreQualifies >= 2) {
      phases.push('finale');
      phases.push('petite-finale');
    }

    return phases;
  }

  static async getPouleClassement(pouleId) {
    const matchs = await Match.find({
      poule: pouleId,
      statut: 'terminé'
    });

    const participants = await Poule.findById(pouleId).select('participants');

    const classement = {};

    for (const joueurId of participants.participants) {
      classement[joueurId.toString()] = {
        joueurId,
        victoires: 0,
        pointsPour: 0,
        pointsContre: 0
      };
    }

    for (const match of matchs) {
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
    }

    const classementArray = Object.values(classement)
      .map(item => ({
        ...item,
        points: item.victoires * 2,
        differentiel: item.pointsPour - item.pointsContre
      }))
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.differentiel !== a.differentiel) return b.differentiel - a.differentiel;
        return b.pointsPour - a.pointsPour;
      });

    return classementArray;
  }

  static shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  static async getCompetitionFormat(competitionId) {
    const Competition = require('../models/Competition');
    const comp = await Competition.findById(competitionId).select('formatPoules');
    return comp.formatPoules;
  }

  static async deletePoules(competitionId, categorie) {
    const poules = await Poule.find({
      competition: competitionId,
      categorie
    });

    const matchsEnCours = await Match.findOne({
      competition: competitionId,
      poule: { $in: poules.map(p => p._id) },
      statut: { $in: ['en cours', 'terminé'] }
    });

    if (matchsEnCours) {
      throw new Error('Impossible de supprimer les poules: des matchs sont en cours ou terminés');
    }

    const pouleIds = poules.map(p => p._id);

    await Match.deleteMany({
      poule: { $in: pouleIds }
    });

    await Poule.deleteMany({
      _id: { $in: pouleIds }
    });

    await Inscription.updateMany(
      {
        competition: competitionId,
        categorieInscrite: categorie
      },
      { $unset: { poule: 1 } }
    );

    return { success: true, nombrePoulesSupprimees: poules.length };
  }
}

module.exports = PouleGenerator;
