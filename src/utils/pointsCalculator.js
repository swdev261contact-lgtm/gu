class PointsCalculator {
  static DAVID_BAREME = {
    premier: 100,
    deuxieme: 75,
    troisieme: 50,
    quatrieme: 25,
    huitiemes: 10,
    quarts: 15,
    demiFinales: 20,
    finale: 30,
    petiteFinale: 25,
    victoire: 2
  };

  static CUSTOM_BAREMES = {
    standard: {
      premier: 100,
      deuxieme: 75,
      troisieme: 50,
      quatrieme: 25
    },
    intensif: {
      premier: 150,
      deuxieme: 100,
      troisieme: 50,
      quatrieme: 0
    },
    egalitaire: {
      premier: 40,
      deuxieme: 30,
      troisieme: 20,
      quatrieme: 10
    }
  };

  static calculatePointsPodium(position, baremeType = 'standard') {
    const baremes = this.CUSTOM_BAREMES[baremeType] || this.CUSTOM_BAREMES.standard;

    switch (position) {
      case 1:
      case 'premier':
      case 'vainqueur':
        return baremes.premier;
      case 2:
      case 'deuxieme':
        return baremes.deuxieme;
      case 3:
      case 'troisieme':
        return baremes.troisieme;
      case 4:
      case 'quatrieme':
        return baremes.quatrieme;
      default:
        return 0;
    }
  }

  static calculatePointsPhase(phase) {
    const phasePoints = {
      poules: 0,
      huitiemes: this.DAVID_BAREME.huitiemes,
      quarts: this.DAVID_BAREME.quarts,
      'demi-finales': this.DAVID_BAREME.demiFinales,
      finale: this.DAVID_BAREME.finale,
      'petite-finale': this.DAVID_BAREME.petiteFinale
    };

    return phasePoints[phase] || 0;
  }

  static getQualifiersForFinal(nombreParticipants, systemType = '4/3/2') {
    const qualifiers = {};

    if (systemType === '4/3/2') {
      if (nombreParticipants <= 4) {
        qualifiers.finale = nombreParticipants;
        return qualifiers;
      }
      if (nombreParticipants <= 8) {
        qualifiers.quarts = nombreParticipants;
        return qualifiers;
      }
      if (nombreParticipants <= 16) {
        qualifiers.huitiemes = nombreParticipants;
        return qualifiers;
      }
      if (nombreParticipants <= 32) {
        qualifiers.seiziemes = nombreParticipants;
        return qualifiers;
      }
    }

    if (systemType === 'douze') {
      if (nombreParticipants <= 12) {
        qualifiers.quarts = Math.min(4, nombreParticipants);
        qualifiers.demis = Math.min(2, nombreParticipants);
        qualifiers.finale = 2;
        return qualifiers;
      }
      if (nombreParticipants <= 24) {
        qualifiers.huitiemes = 8;
        qualifiers.quarts = 4;
        qualifiers.demis = 2;
        qualifiers.finale = 2;
        return qualifiers;
      }
    }

    return qualifiers;
  }

  static analyzePoolForQualifiers(classement, numberOfQualifiers, systemType = '4/3/2') {
    if (!classement || classement.length === 0) {
      return [];
    }

    const sorted = [...classement].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.differentiel !== a.differentiel) return b.differentiel - a.differentiel;
      return b.pointsPour - a.pointsPour;
    });

    return sorted.slice(0, numberOfQualifiers).map((item, index) => ({
      position: index + 1,
      joueurId: item.joueurId,
      points: item.points,
      victoires: item.victoires,
      pointsPour: item.pointsPour,
      pointsContre: item.pointsContre,
      differentiel: item.differentiel
    }));
  }

  static getPointsDistribution(nombreParticipants, systemType = 'david') {
    const distribution = {
      systemType,
      nombreParticipants,
      phases: [],
      totalPointsDisputes: 0
    };

    if (systemType === 'david') {
      if (nombreParticipants >= 16) {
        distribution.phases.push({
          phase: 'huitiemes',
          participants: 16,
          points: this.DAVID_BAREME.huitiemes,
          totalPoints: this.DAVID_BAREME.huitiemes * 16
        });
      }

      if (nombreParticipants >= 8) {
        distribution.phases.push({
          phase: 'quarts',
          participants: 8,
          points: this.DAVID_BAREME.quarts,
          totalPoints: this.DAVID_BAREME.quarts * 8
        });
      }

      distribution.phases.push({
        phase: 'demi-finales',
        participants: 4,
        points: this.DAVID_BAREME.demiFinales,
        totalPoints: this.DAVID_BAREME.demiFinales * 4
      });

      distribution.phases.push({
        phase: 'finale',
        participants: 2,
        points: this.DAVID_BAREME.finale,
        totalPoints: this.DAVID_BAREME.finale * 2
      });

      distribution.phases.push({
        phase: 'petite-finale',
        participants: 2,
        points: this.DAVID_BAREME.petiteFinale,
        totalPoints: this.DAVID_BAREME.petiteFinale * 2
      });
    }

    distribution.totalPointsDisputes = distribution.phases.reduce((sum, p) => sum + p.totalPoints, 0);

    return distribution;
  }

  static calculateFinalScore(joueur, resultats, matchesPhases = {}) {
    let score = 0;

    if (resultats.podium) {
      score += this.calculatePointsPodium(resultats.podium);
    }

    if (matchesPhases) {
      for (const [phase, played] of Object.entries(matchesPhases)) {
        if (played && phase !== 'poules') {
          score += this.calculatePointsPhase(phase);
        }
      }
    }

    return {
      joueur,
      scoreTotal: score,
      detailsPoints: {
        podium: resultats.podium ? this.calculatePointsPodium(resultats.podium) : 0,
        phases: this.calculatePointsPhase(matchesPhases)
      }
    };
  }

  static getBaremeDescription(baremeType = 'standard') {
    const descriptions = {
      standard: {
        nom: 'Barème Standard DAVID',
        description: 'Système de points standard pour compétitions',
        premier: 100,
        deuxieme: 75,
        troisieme: 50,
        quatrieme: 25,
        topPoints: 250
      },
      intensif: {
        nom: 'Barème Intensif',
        description: 'Valorise fortement la première place',
        premier: 150,
        deuxieme: 100,
        troisieme: 50,
        quatrieme: 0,
        topPoints: 300
      },
      egalitaire: {
        nom: 'Barème Égalitaire',
        description: 'Distribution plus égale des points',
        premier: 40,
        deuxieme: 30,
        troisieme: 20,
        quatrieme: 10,
        topPoints: 100
      }
    };

    return descriptions[baremeType] || descriptions.standard;
  }

  static getTop9Points(resultats) {
    if (!resultats || resultats.length === 0) {
      return { top9: [], totalTop9: 0 };
    }

    const sorted = [...resultats]
      .sort((a, b) => b.points - a.points)
      .slice(0, 9);

    const totalTop9 = sorted.reduce((sum, r) => sum + r.points, 0);

    return {
      top9: sorted,
      totalTop9,
      nombreResultats: resultats.length,
      nombreExclus: Math.max(0, resultats.length - 9)
    };
  }

  static simulateSeeding(joueurs, nombreTetes = 4) {
    const sorted = [...joueurs].sort((a, b) => b.pointsTotal - a.pointsTotal);

    const tetes = sorted.slice(0, nombreTetes);
    const autres = sorted.slice(nombreTetes);

    return {
      tetes,
      autres,
      nombreTetes,
      nombreAutres: autres.length
    };
  }

  static getAveragePoints(joueur, nombreCompetitions) {
    if (nombreCompetitions === 0) return 0;
    return (joueur.pointsTotal / nombreCompetitions).toFixed(2);
  }

  static getFormula() {
    return {
      nom: 'Système de Points DAVID',
      description: 'Système de calcul des points pour palets',
      podiumPoints: {
        premier: 100,
        deuxieme: 75,
        troisieme: 50,
        quatrieme: 25
      },
      phasePoints: {
        poules: 'Aucun (seulement victoires * 2)',
        huitiemes: 10,
        quarts: 15,
        'demi-finales': 20,
        finale: 30,
        'petite-finale': 25
      },
      poulesVictoire: 2,
      qualification: 'Top N de chaque poule se qualifie pour phases finales',
      top9: 'Meilleurs 9 résultats comptent pour qualification'
    };
  }
}

module.exports = PointsCalculator;
