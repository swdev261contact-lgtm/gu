const mongoose = require('mongoose');

const pouleSchema = new mongoose.Schema({
  competition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Competition',
    required: true
  },
  categorie: {
    type: String,
    enum: ['individuHomme', 'individuFemme', 'junior', 'doublette'],
    required: true
  },
  numero: {
    type: Number,
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Joueur'
  }],
  matchs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match'
  }],
  statut: {
    type: String,
    enum: ['en attente', 'en cours', 'terminée'],
    default: 'en attente'
  }
}, {
  timestamps: true
});

pouleSchema.index({ competition: 1, categorie: 1 });
pouleSchema.index({ competition: 1, numero: 1 });

module.exports = mongoose.model('Poule', pouleSchema);
