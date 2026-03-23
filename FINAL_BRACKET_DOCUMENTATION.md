# Documentation des Phases Finales et Système de Points DAVID

## Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Système de Points DAVID](#système-de-points-david)
3. [Génération Automatique des Phases Finales](#génération-automatique-des-phases-finales)
4. [Systèmes de Bracket](#systèmes-de-bracket)
5. [Endpoints API](#endpoints-api)
6. [Exemples d'Utilisation](#exemples-dutilisation)
7. [Logique de Jeu](#logique-de-jeu)

---

## Vue d'ensemble

Ce système gère automatiquement :
- **Système de points** : Calcul des points selon le barème DAVID
- **Génération de bracket** : Création automatique des phases finales
- **Qualifications** : Extraction des qualifiés des poules
- **Phases finales** : Quarts, demi-finales, finale, petite-finale
- **Simulateurs** : Prédire les points des résultats

---

## Système de Points DAVID

### Barème Standard

Le système DAVID utilise un barème de points spécifique pour récompenser les performances.

#### Points de Podium

| Position | Points |
|----------|--------|
| 1er (Vainqueur) | 100 |
| 2e | 75 |
| 3e | 50 |
| 4e | 25 |

#### Points de Phases Finales

| Phase | Points |
|-------|--------|
| Poules (victoire) | 2 |
| Huitièmes | 10 |
| Quarts | 15 |
| Demi-finales | 20 |
| Finale | 30 |
| Petite-finale | 25 |

### Calcul des Points Totaux

**Formule :**
```
Points Totaux = Points Podium + Points Phases Finales
```

**Exemple :**
```
Joueur classé 2e ayant participé aux phases suivantes :
- Poules : 11 victoires = 11 × 2 = 22 points (non comptabilisés)
- Quarts : 1 victoire = 15 points
- Demi-finales : 1 victoire = 20 points
- Finale : 2e place = 75 points

Total = 75 + 15 + 20 = 110 points
```

### Barèmes Alternatifs

#### Barème Intensif
- 1er : 150 points
- 2e : 100 points
- 3e : 50 points
- 4e : 0 points

Valorise fortement le premier classement.

#### Barème Égalitaire
- 1er : 40 points
- 2e : 30 points
- 3e : 20 points
- 4e : 10 points

Distribution plus équilibrée.

---

## Génération Automatique des Phases Finales

### Processus

1. **Extraction des qualifiés** des poules
2. **Tri par système** (DOUZE, 4/3/2, etc.)
3. **Génération du bracket** (matchs de phases finales)
4. **Organisation des matchs** par phase

### Qualification Automatique

Les qualifiés sont sélectionnés en fonction du système :

#### Système DOUZE
- **1er de chaque poule** : Automatiquement qualifié
- **2e de chaque poule** : Qualifié si place disponible
- **Maximum** : 12 qualifiés

**Tri des qualifiés :**
1. Points de poule (victoires × 2)
2. Différentiel (points pour - points contre)
3. Points marqués

#### Système 4/3/2
- **1er de poule** : Toujours qualifié
- **2e si 2+ gagnants** : Qualifié
- **Nombre** : Adapté au nombre de poules
- **Maximum** : 8-16 qualifiés

#### Système 8/4/2
- Format équilibré
- **Maximum** : 8 qualifiés

#### Système 16/8/4
- **Maximum** : 16 qualifiés
- Pour très grandes compétitions

---

## Systèmes de Bracket

### Système DOUZE

**Configuration :** 1er + 2e de chaque poule (max 12)

**Phases :**
```
12 qualifiés → Quarts (8)
              ↓
8 demi-finalistes → Demi-finales (4)
              ↓
4 finalistes → Finale (2 gagnants)
              ↓
2 finalistes → Petite-finale (2 perdants)
```

**Avantages :**
- Récompense équitable pour tous
- Permet les 2e qualifiés
- Flexible selon nombre de poules
- Format standard DAVID

### Système 4/3/2

**Configuration :** Progressif

**Phases :**
```
16 qualifiés → Huitièmes (16)
              ↓
8 qualifiés → Quarts (8)
              ↓
4 demi-finalistes → Demi-finales (4)
              ↓
2 finalistes → Finale (2)
              ↓
2 perdants → Petite-finale (2)
```

**Avantages :**
- Progression naturelle
- Beaucoup de matchs en phases finales
- Format pour grands tournois

### Système 8/4/2

**Configuration :** Format équilibré

**Phases :**
```
8 qualifiés → Quarts (8)
            ↓
4 demi-finalistes → Demi-finales (4)
            ↓
2 finalistes → Finale (2)
            ↓
2 perdants → Petite-finale (2)
```

**Avantages :**
- Nombre moyen de participants
- Format pour compétitions régionales
- Équilibre optimal

### Système 16/8/4

**Configuration :** Maximum

**Phases :**
```
16 qualifiés → Huitièmes (16)
             ↓
8 qualifiés → Quarts (8)
             ↓
4 demi-finalistes → Demi-finales (4)
             ↓
2 finalistes → Finale (2)
             ↓
2 perdants → Petite-finale (2)
```

**Avantages :**
- Maximum de participants
- Pour très grands tournois
- Beaucoup de phases

---

## Endpoints API

**Base Path :** `/api/bracket`

### POST `/generate`

Générer automatiquement les phases finales.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme",
  "systemType": "douze"
}
```

**Fields :**
- `competitionId` *(ID, requis)* - ID de la compétition
- `categorie` *(enum, requis)* - `individuHomme|individuFemme|junior|doublette`
- `systemType` *(enum, requis)* - `douze|4/3/2|8/4/2|16/8/4`

**Response (201) :**
```json
{
  "success": true,
  "message": "Bracket DOUZE généré avec 12 qualifiés",
  "data": {
    "systemType": "douze",
    "nombreQualifies": 12,
    "qualifiers": [
      {
        "position": 1,
        "joueurId": "507f1f77bcf86cd799439012",
        "points": 6,
        "victoires": 3,
        "pointsPour": 39,
        "pointsContre": 21,
        "differentiel": 18
      }
    ],
    "bracket": {
      "systemType": "douze",
      "nombreQualifies": 12,
      "phases": [
        {
          "name": "quarts",
          "ordre": 1,
          "nombreParticipants": 12,
          "nombreMatchs": 6,
          "matches": [
            {
              "matchId": "507f...",
              "joueur1": "507f...",
              "joueur2": "507f...",
              "numeroMatch": 1
            }
          ]
        },
        {
          "name": "demi-finales",
          "ordre": 2,
          "nombreParticipants": 4,
          "nombreMatchs": 2
        },
        {
          "name": "finale",
          "ordre": 3,
          "nombreParticipants": 2,
          "nombreMatchs": 1
        },
        {
          "name": "petite-finale",
          "ordre": 3,
          "nombreParticipants": 2,
          "nombreMatchs": 1
        }
      ],
      "totalMatches": 10
    }
  }
}
```

---

### GET `/status`

Récupérer le statut des phases finales.

**Authentification :** Non requise

**Query Parameters :**
- `competitionId` *(ID, requis)* - ID de la compétition
- `categorie` *(string, requis)* - Catégorie
- `phase` *(string)* - Phase spécifique

**Exemple :**
```bash
GET /api/bracket/status?competitionId=507f1f77bcf86cd799439013&categorie=individuHomme&phase=quarts
```

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "total": 10,
    "completed": 4,
    "inProgress": 1,
    "pending": 5,
    "competitionId": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme",
    "matches": [
      {
        "id": "507f1f77bcf86cd799439030",
        "phase": "quarts",
        "joueur1": "Dupont Jean",
        "joueur2": "Martin Pierre",
        "score1": 13,
        "score2": 8,
        "vainqueur": "Dupont Jean",
        "statut": "terminé",
        "numeroMatch": 1
      }
    ]
  }
}
```

---

### GET `/results`

Récupérer les résultats finaux.

**Authentification :** Non requise

**Query Parameters :**
- `competitionId` *(ID, requis)* - ID de la compétition
- `categorie` *(string, requis)* - Catégorie

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "competitionId": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme",
    "premier": "Dupont Jean",
    "deuxieme": "Martin Pierre",
    "troisieme": "Nantes Paul",
    "quatrieme": "Rennes Jacques"
  }
}
```

---

### GET `/systems`

Récupérer la description des systèmes disponibles.

**Authentification :** Non requise

**Query Parameters :**
- `systemType` *(string)* - Type spécifique (optionnel)

**Exemple 1 : Tous les systèmes**
```bash
GET /api/bracket/systems
```

**Response :**
```json
{
  "success": true,
  "data": {
    "douze": {
      "nom": "Système DOUZE",
      "description": "12 qualifiés maximum : 1er + 2e de chaque poule",
      "phases": ["quarts", "demi-finales", "finale", "petite-finale"],
      "maxParticipants": 12,
      "avantages": [
        "Équitable pour tous les gagnants de poule",
        "Permet les 2e qualifiés",
        "Format standard DAVID"
      ]
    },
    "4/3/2": {...},
    "8/4/2": {...},
    "16/8/4": {...}
  }
}
```

**Exemple 2 : Un système spécifique**
```bash
GET /api/bracket/systems?systemType=douze
```

---

### GET `/formula`

Récupérer la formule de points complète.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "formula": {
      "nom": "Système de Points DAVID",
      "description": "Système de calcul des points pour palets",
      "podiumPoints": {
        "premier": 100,
        "deuxieme": 75,
        "troisieme": 50,
        "quatrieme": 25
      },
      "phasePoints": {
        "poules": "Aucun (seulement victoires * 2)",
        "huitiemes": 10,
        "quarts": 15,
        "demi-finales": 20,
        "finale": 30,
        "petite-finale": 25
      },
      "poulesVictoire": 2,
      "qualification": "Top N de chaque poule",
      "top9": "Meilleurs 9 résultats comptent"
    },
    "bareme": {
      "premier": 100,
      "deuxieme": 75,
      "troisieme": 50,
      "quatrieme": 25,
      "huitiemes": 10,
      "quarts": 15,
      "demiFinales": 20,
      "finale": 30,
      "petiteFinale": 25,
      "victoire": 2
    },
    "baremeDescription": {
      "nom": "Barème Standard DAVID",
      "description": "Système de points standard pour compétitions",
      "premier": 100,
      "deuxieme": 75,
      "troisieme": 50,
      "quatrieme": 25,
      "topPoints": 250
    },
    "allBaremes": {
      "standard": {...},
      "intensif": {...},
      "egalitaire": {...}
    }
  }
}
```

---

### POST `/simulate-points`

Simuler les points qu'un joueur obtiendrait.

**Authentification :** Non requise

**Request Body :**
```json
{
  "position": 2,
  "phases": {
    "quarts": true,
    "demi-finales": true,
    "finale": false,
    "petite-finale": false
  }
}
```

**Fields :**
- `position` *(integer, requis)* - Position : 1, 2, 3 ou 4
- `phases` *(object)* - Phases jouées (true/false)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "position": 2,
    "pointsPodium": 75,
    "phases": {
      "quarts": 15,
      "demi-finales": 20
    },
    "pointsPhases": 35,
    "totalPoints": 110,
    "simulation": {
      "message": "Joueur classé 2e avec phases : quarts, demi-finales"
    }
  }
}
```

---

### GET `/analyze-qualification`

Analyser les critères de qualification.

**Authentification :** Non requise

**Query Parameters :**
- `competitionId` *(ID)* - ID de la compétition
- `categorie` *(string)* - Catégorie
- `systemType` *(string)* - Type de système (défaut: douze)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "system": "douze",
    "description": {
      "nom": "Système DOUZE",
      "description": "12 qualifiés maximum...",
      "maxParticipants": 12
    },
    "maxQualifiers": 12,
    "criteresQualification": {
      "premier": "Vainqueur de poule",
      "deuxieme": "Deuxième de poule (si système DOUZE)",
      "tiebreak": [
        "Points de victoire (2 par victoire)",
        "Différentiel (pointsPour - pointsContre)",
        "Points marqués"
      ]
    },
    "pointsDisputes": {
      "systemType": "david",
      "nombreParticipants": 12,
      "phases": [
        {
          "phase": "quarts",
          "participants": 8,
          "points": 15,
          "totalPoints": 120
        },
        {
          "phase": "demi-finales",
          "participants": 4,
          "points": 20,
          "totalPoints": 80
        }
      ],
      "totalPointsDisputes": 200
    }
  }
}
```

---

## Exemples d'Utilisation

### Workflow Complet

#### 1. Générer les poules
```bash
POST /api/poules/generate
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme"
}
```

#### 2. Jouer les matchs de poules
```bash
PATCH /api/matchs/507f1f77bcf86cd799439030/score
{
  "score1": 13,
  "score2": 8
}
```

#### 3. Générer les phases finales
```bash
POST /api/bracket/generate
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme",
  "systemType": "douze"
}
```

#### 4. Jouer les phases finales
```bash
PATCH /api/matchs/507f1f77bcf86cd799439050/score
{
  "score1": 13,
  "score2": 8
}
```

#### 5. Récupérer les résultats
```bash
GET /api/bracket/results?competitionId=507f1f77bcf86cd799439013&categorie=individuHomme
```

### Simulation de Points

**Scénario :** Joueur qui finit 3e après avoir joué jusqu'aux demi-finales

```bash
POST /api/bracket/simulate-points
{
  "position": 3,
  "phases": {
    "quarts": true,
    "demi-finales": true,
    "finale": false,
    "petite-finale": true
  }
}
```

**Résultat :**
```json
{
  "position": 3,
  "pointsPodium": 50,
  "phases": {
    "quarts": 15,
    "demi-finales": 20,
    "petite-finale": 25
  },
  "pointsPhases": 60,
  "totalPoints": 110
}
```

---

## Logique de Jeu

### Poules

**Objectif :** Terminer 1er ou 2e pour se qualifier

**Points :**
- Victoire : 2 points
- Défaite : 0 point

**Classement :**
1. Points totaux (victoires × 2)
2. Différentiel (points marqués - points encaissés)
3. Points marqués

### Phases Finales

**Format :** Élimination directe

**Phases :**
1. **Quarts** (12 → 8) : 6 matchs
2. **Demi-finales** (8 → 4) : 2 matchs
3. **Finale** (4 → 2) : 1 match (vainqueur 1er)
4. **Petite-finale** (4 → 2) : 1 match (vainqueur 3e)

### Calcul Final

```
Points Totaux = Points Podium + Points Phases
```

**Exemple complet :**
```
Joueur : Dupont Jean
- 1er de sa poule : qualifié
- Quarts : Victoire (13-8) → +15 points
- Demi-finales : Victoire (13-10) → +20 points
- Finale : Victoire (13-12) → +100 points (1er)

Total = 100 + 15 + 20 = 135 points
```

### Promotion Automatique

Si un joueur ne peut participer :
1. Le 2e qualifié de la même poule prend sa place
2. Automatique et immédiat
3. Notification envoyée au joueur

---

## Statistiques et Analytics

### Top 9

Meilleurs 9 résultats pour qualification système.

**Utilité :** Pour les systèmes de qualification fédéraux

**Récupération :**
```bash
GET /api/classements/joueur/507f1f77bcf86cd799439012/stats
```

**Réponse :**
```json
{
  "data": {
    "joueur": {...},
    "statistiques": {
      "pointsTotal": 1250,
      "pointsTop9": 950,
      "nombreVictoires": 8,
      "nombrePodiums": 12,
      "nombreCompetitions": 18
    },
    "top9Performances": [
      { "competition": "Championnat 2026", "position": 1, "points": 135 },
      { "competition": "Grand Prix 2026", "position": 2, "points": 110 }
    ]
  }
}
```

---

## Notes Importantes

1. **Qualification Automatique** : Les qualifiés sont extraits automatiquement à partir des poules
2. **Tri Intelligent** : Utilise un système de tiebreak pour départager les joueurs
3. **Système Flexible** : Adapte le nombre de phases selon le nombre de qualifiés
4. **Points DAVID** : Barème standard, avec options alternatives disponibles
5. **Petite-Finale** : Toujours jouée pour déterminer le 3e et 4e place
6. **Top 9** : Système standard pour les qualifications fédérales

---

**Fin de la documentation**

Pour plus d'informations, consultez l'API_COMPLETE.md
