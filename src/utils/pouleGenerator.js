const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const generatePoules = (participants, format) => {
  const nombreParticipants = participants.length;
  const formatNum = parseInt(format);

  if (!['4', '6', '8', '12'].includes(format)) {
    throw new Error('Format de poules invalide. Formats acceptés: 4, 6, 8, 12');
  }

  if (nombreParticipants % formatNum !== 0) {
    throw new Error(`Le nombre de participants (${nombreParticipants}) doit être divisible par ${formatNum}`);
  }

  const nombrePoules = nombreParticipants / formatNum;
  const participantsMelanges = shuffleArray(participants);
  const poules = [];

  for (let i = 0; i < nombrePoules; i++) {
    const debut = i * formatNum;
    const fin = debut + formatNum;
    poules.push(participantsMelanges.slice(debut, fin));
  }

  return poules;
};

const generateMatchsPoule = (participants, pouleId, numeroPoule) => {
  const matchs = [];
  let numeroMatch = 1;

  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      matchs.push({
        joueur1: participants[i],
        joueur2: participants[j],
        poule: pouleId,
        numeroMatch: numeroMatch++,
        numeroPoule
      });
    }
  }

  return matchs;
};

const generateTableauFinal = (qualifies, phase) => {
  const matchs = [];
  const nombreMatchs = qualifies.length / 2;

  for (let i = 0; i < nombreMatchs; i++) {
    matchs.push({
      joueur1: qualifies[i * 2],
      joueur2: qualifies[i * 2 + 1],
      phase: phase,
      numeroMatch: i + 1
    });
  }

  return matchs;
};

const determinePhaseEliminatoire = (nombreQualifies) => {
  switch (nombreQualifies) {
    case 2:
      return 'finale';
    case 4:
      return 'demi-finales';
    case 8:
      return 'quarts';
    case 16:
      return 'huitiemes';
    default:
      throw new Error('Nombre de qualifiés invalide pour le tableau final');
  }
};

module.exports = {
  generatePoules,
  generateMatchsPoule,
  generateTableauFinal,
  determinePhaseEliminatoire,
  shuffleArray
};
