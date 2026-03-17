const Inscription = require('../models/Inscription');
const Competition = require('../models/Competition');

class InscriptionManager {
  static async checkPECORule(joueurId, competitionId, currentInscriptionId = null) {
    const query = {
      joueur: joueurId,
      competition: competitionId,
      statut: { $ne: 'annulée' }
    };

    if (currentInscriptionId) {
      query._id = { $ne: currentInscriptionId };
    }

    const existingInscription = await Inscription.findOne(query);
    return existingInscription ? true : false;
  }

  static async countConfirmedInscriptions(competitionId, categorieInscrite) {
    const count = await Inscription.countDocuments({
      competition: competitionId,
      categorieInscrite,
      statut: 'confirmée'
    });
    return count;
  }

  static async countWaitlistInscriptions(competitionId, categorieInscrite) {
    const count = await Inscription.countDocuments({
      competition: competitionId,
      categorieInscrite,
      statut: 'en attente'
    });
    return count;
  }

  static async addInscription(competition, joueurId, categorieInscrite, partenaire) {
    const categorieData = competition.categories[categorieInscrite];

    const confirmedCount = await this.countConfirmedInscriptions(
      competition._id,
      categorieInscrite
    );
    const waitlistCount = await this.countWaitlistInscriptions(
      competition._id,
      categorieInscrite
    );

    let statut = 'confirmée';
    let positionListeAttente = null;
    let messageRetour = 'Inscription confirmée avec succès';

    if (categorieData.quota > 0 && confirmedCount >= categorieData.quota) {
      statut = 'en attente';
      positionListeAttente = waitlistCount + 1;
      messageRetour = `Quota atteint. Vous êtes en liste d'attente (position ${positionListeAttente})`;
    }

    const inscription = await Inscription.create({
      competition: competition._id,
      joueur: joueurId,
      categorieInscrite,
      partenaire: categorieInscrite === 'doublette' ? partenaire : undefined,
      statut,
      positionListeAttente
    });

    await this.updateCategoryStats(competition._id, categorieInscrite);

    return { inscription, statut, positionListeAttente, messageRetour };
  }

  static async updateCategoryStats(competitionId, categorieInscrite) {
    const confirmed = await this.countConfirmedInscriptions(
      competitionId,
      categorieInscrite
    );
    const waitlist = await this.countWaitlistInscriptions(
      competitionId,
      categorieInscrite
    );

    await Competition.findByIdAndUpdate(
      competitionId,
      {
        $set: {
          [`categories.${categorieInscrite}.inscrits`]: confirmed,
          [`categories.${categorieInscrite}.listeAttente`]: waitlist
        }
      },
      { new: true }
    );
  }

  static async promoteFromWaitlist(competitionId, categorieInscrite) {
    const premierEnAttente = await Inscription.findOne({
      competition: competitionId,
      categorieInscrite,
      statut: 'en attente'
    }).sort({ dateInscription: 1 });

    if (premierEnAttente) {
      premierEnAttente.statut = 'confirmée';
      premierEnAttente.positionListeAttente = null;
      await premierEnAttente.save();

      const allEnAttente = await Inscription.find({
        competition: competitionId,
        categorieInscrite,
        statut: 'en attente'
      }).sort({ dateInscription: 1 });

      let position = 1;
      for (const insc of allEnAttente) {
        insc.positionListeAttente = position;
        await insc.save();
        position++;
      }

      await this.updateCategoryStats(competitionId, categorieInscrite);

      return premierEnAttente;
    }

    return null;
  }

  static async cancelInscription(inscriptionId) {
    const inscription = await Inscription.findById(inscriptionId);

    if (!inscription) {
      throw new Error('Inscription non trouvée');
    }

    const ancienStatut = inscription.statut;
    inscription.statut = 'annulée';
    await inscription.save();

    const competition = await Competition.findById(inscription.competition);

    if (!competition) {
      throw new Error('Compétition non trouvée');
    }

    if (ancienStatut === 'confirmée') {
      const promoted = await this.promoteFromWaitlist(
        inscription.competition,
        inscription.categorieInscrite
      );

      if (!promoted) {
        await this.updateCategoryStats(
          inscription.competition,
          inscription.categorieInscrite
        );
      }
    } else if (ancienStatut === 'en attente') {
      const allEnAttente = await Inscription.find({
        competition: inscription.competition,
        categorieInscrite: inscription.categorieInscrite,
        statut: 'en attente'
      }).sort({ dateInscription: 1 });

      let position = 1;
      for (const insc of allEnAttente) {
        insc.positionListeAttente = position;
        await insc.save();
        position++;
      }

      await this.updateCategoryStats(
        inscription.competition,
        inscription.categorieInscrite
      );
    }

    return inscription;
  }

  static async getInscriptionStats(competitionId, categorieInscrite) {
    const confirmed = await this.countConfirmedInscriptions(
      competitionId,
      categorieInscrite
    );
    const waitlist = await this.countWaitlistInscriptions(
      competitionId,
      categorieInscrite
    );

    return { confirmed, waitlist };
  }
}

module.exports = InscriptionManager;
