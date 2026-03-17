const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  competition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Competition',
    required: true
  },
  poule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Poule'
  },
  joueur1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur',
    required: true
  },
  joueur2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur',
    required: true
  },
  score1: {
    type: Number,
    default: null
  },
  score2: {
    type: Number,
    default: null
  },
  vainqueur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur'
  },
  phase: {
    type: String,
    enum: ['poules', 'huitiemes', 'quarts', 'demi-finales', 'finale', 'petite-finale'],
    default: 'poules'
  },
  statut: {
    type: String,
    enum: ['à venir', 'en cours', 'terminé', 'forfait'],
    default: 'à venir'
  },
  numeroMatch: {
    type: Number
  },
  dateHeureDebut: {
    type: Date
  },
  dateHeureFin: {
    type: Date
  }
}, {
  timestamps: true
});

matchSchema.index({ competition: 1, phase: 1 });
matchSchema.index({ poule: 1, statut: 1 });
matchSchema.index({ joueur1: 1, joueur2: 1 });
matchSchema.index({ competition: 1, statut: 1 });

module.exports = mongoose.model('Match', matchSchema);
