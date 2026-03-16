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
  phase: {
    type: String,
    enum: ['poules', 'huitiemes', 'quarts', 'demi-finales', 'finale', 'petite-finale'],
    default: 'poules'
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
    default: 0
  },
  score2: {
    type: Number,
    default: 0
  },
  vainqueur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur'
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

matchSchema.index({ competition: 1, phase: 1, numeroMatch: 1 });

module.exports = mongoose.model('Match', matchSchema);
