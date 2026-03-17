const mongoose = require('mongoose');

const inscriptionSchema = new mongoose.Schema({
  competition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Competition',
    required: true
  },
  joueur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur',
    required: true
  },
  categorieInscrite: {
    type: String,
    enum: ['individuHomme', 'individuFemme', 'junior', 'doublette'],
    required: true
  },
  partenaire: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur'
  },
  statut: {
    type: String,
    enum: ['confirmée', 'en attente', 'annulée'],
    default: 'confirmée'
  },
  dateInscription: {
    type: Date,
    default: Date.now
  },
  positionListeAttente: {
    type: Number
  },
  poule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Poule'
  }
}, {
  timestamps: true
});

inscriptionSchema.index({ competition: 1, joueur: 1, statut: 1 });
inscriptionSchema.index({ competition: 1, categorieInscrite: 1, statut: 1 });
inscriptionSchema.index({ competition: 1, statut: 1 });
inscriptionSchema.index({ dateInscription: 1 });

module.exports = mongoose.model('Inscription', inscriptionSchema);
