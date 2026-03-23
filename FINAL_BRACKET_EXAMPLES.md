# Exemples Pratiques - Phases Finales et Points DAVID

## Exemples cURL

### 1. Récupérer la formule de points

```bash
curl -X GET http://localhost:3001/api/bracket/formula \
  -H "Content-Type: application/json"
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "formula": {
      "nom": "Système de Points DAVID",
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
      }
    }
  }
}
```

---

### 2. Voir tous les systèmes disponibles

```bash
curl -X GET http://localhost:3001/api/bracket/systems \
  -H "Content-Type: application/json"
```

---

### 3. Voir un système spécifique

```bash
curl -X GET "http://localhost:3001/api/bracket/systems?systemType=douze" \
  -H "Content-Type: application/json"
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "nom": "Système DOUZE",
    "description": "12 qualifiés maximum : 1er + 2e de chaque poule (max 6 poules)",
    "phases": ["quarts", "demi-finales", "finale", "petite-finale"],
    "maxParticipants": 12,
    "avantages": [
      "Équitable pour tous les gagnants de poule",
      "Permet les 2e qualifiés",
      "Flexible selon nombre de poules"
    ]
  }
}
```

---

### 4. Générer les phases finales

```bash
curl -X POST http://localhost:3001/api/bracket/generate \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "competitionId": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme",
    "systemType": "douze"
  }'
```

**Réponse :**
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
      },
      {
        "position": 2,
        "joueurId": "507f1f77bcf86cd799439016",
        "points": 4,
        "victoires": 2,
        "pointsPour": 34,
        "pointsContre": 27,
        "differentiel": 7
      }
    ],
    "bracket": {
      "systemType": "douze",
      "nombreQualifies": 12,
      "structure": {
        "phases": [
          {
            "name": "quarts",
            "ordre": 1,
            "participants": 12
          },
          {
            "name": "demi-finales",
            "ordre": 2,
            "participants": 4
          },
          {
            "name": "finale",
            "ordre": 3,
            "participants": 2
          },
          {
            "name": "petite-finale",
            "ordre": 3,
            "participants": 2
          }
        ]
      },
      "phases": [
        {
          "name": "quarts",
          "ordre": 1,
          "nombreParticipants": 12,
          "nombreMatchs": 6,
          "matches": [
            {
              "matchId": "507f1f77bcf86cd799439030",
              "joueur1": "507f1f77bcf86cd799439012",
              "joueur2": "507f1f77bcf86cd799439016",
              "numeroMatch": 1
            },
            {
              "matchId": "507f1f77bcf86cd799439031",
              "joueur1": "507f1f77bcf86cd799439017",
              "joueur2": "507f1f77bcf86cd799439018",
              "numeroMatch": 2
            }
          ]
        },
        {
          "name": "demi-finales",
          "ordre": 2,
          "nombreParticipants": 4,
          "nombreMatchs": 2,
          "matches": [...]
        },
        {
          "name": "finale",
          "ordre": 3,
          "nombreParticipants": 2,
          "nombreMatchs": 1,
          "matches": [...]
        },
        {
          "name": "petite-finale",
          "ordre": 3,
          "nombreParticipants": 2,
          "nombreMatchs": 1,
          "matches": [...]
        }
      ],
      "totalMatches": 10
    }
  }
}
```

---

### 5. Vérifier le statut des phases finales

```bash
curl -X GET "http://localhost:3001/api/bracket/status?competitionId=507f1f77bcf86cd799439013&categorie=individuHomme" \
  -H "Content-Type: application/json"
```

**Réponse :**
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
      },
      {
        "id": "507f1f77bcf86cd799439031",
        "phase": "quarts",
        "joueur1": "Nantes Paul",
        "joueur2": "Rennes Jacques",
        "score1": null,
        "score2": null,
        "vainqueur": null,
        "statut": "à venir",
        "numeroMatch": 2
      }
    ]
  }
}
```

---

### 6. Simuler les points d'un résultat

```bash
curl -X POST http://localhost:3001/api/bracket/simulate-points \
  -H "Content-Type: application/json" \
  -d '{
    "position": 2,
    "phases": {
      "quarts": true,
      "demi-finales": true,
      "finale": false,
      "petite-finale": false
    }
  }'
```

**Réponse :**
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

### 7. Voir les critères de qualification

```bash
curl -X GET "http://localhost:3001/api/bracket/analyze-qualification?competitionId=507f1f77bcf86cd799439013&categorie=individuHomme&systemType=douze" \
  -H "Content-Type: application/json"
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "system": "douze",
    "description": {
      "nom": "Système DOUZE",
      "description": "12 qualifiés maximum : 1er + 2e de chaque poule (max 6 poules)",
      "maxParticipants": 12,
      "avantages": [
        "Équitable pour tous les gagnants de poule",
        "Permet les 2e qualifiés",
        "Flexible selon nombre de poules",
        "Format standard DAVID"
      ]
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
        },
        {
          "phase": "finale",
          "participants": 2,
          "points": 30,
          "totalPoints": 60
        },
        {
          "phase": "petite-finale",
          "participants": 2,
          "points": 25,
          "totalPoints": 50
        }
      ],
      "totalPointsDisputes": 310
    }
  }
}
```

---

### 8. Récupérer les résultats finaux

```bash
curl -X GET "http://localhost:3001/api/bracket/results?competitionId=507f1f77bcf86cd799439013&categorie=individuHomme" \
  -H "Content-Type: application/json"
```

**Réponse :**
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

## Workflow Complet : Pas à Pas

### Étape 1 : Créer une compétition avec poules

```bash
# Créer la compétition
curl -X POST http://localhost:3001/api/competitions \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "nomEvenement": "Championnat Régional 2026",
    "ville": "Rennes",
    "date": "2026-06-15",
    "nombrePlaces": 128,
    "categories": {
      "individuHomme": {
        "active": true,
        "quota": 32
      }
    },
    "formatPoules": "4"
  }'
```

---

### Étape 2 : Inscrire des joueurs

```bash
# S'inscrire à la compétition
curl -X POST http://localhost:3001/api/inscriptions \
  -H "Authorization: Bearer <TOKEN_JOUEUR>" \
  -H "Content-Type: application/json" \
  -d '{
    "competitionId": "507f1f77bcf86cd799439013",
    "categorieInscrite": "individuHomme"
  }'
```

---

### Étape 3 : Générer les poules

```bash
curl -X POST http://localhost:3001/api/poules/generate \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "competitionId": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme"
  }'
```

---

### Étape 4 : Jouer les matchs de poules

```bash
# Récupérer les matchs
curl -X GET "http://localhost:3001/api/matchs?competition=507f1f77bcf86cd799439013&phase=poules" \
  -H "Authorization: Bearer <TOKEN>"

# Mettre à jour les scores
curl -X PATCH "http://localhost:3001/api/matchs/507f1f77bcf86cd799439030/score" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 13,
    "score2": 8
  }'
```

---

### Étape 5 : Générer les phases finales

```bash
curl -X POST http://localhost:3001/api/bracket/generate \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "competitionId": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme",
    "systemType": "douze"
  }'
```

---

### Étape 6 : Jouer les matchs de phases finales

```bash
# Quarts
curl -X PATCH "http://localhost:3001/api/matchs/507f1f77bcf86cd799439050/score" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 13,
    "score2": 8
  }'

# Demi-finales
curl -X PATCH "http://localhost:3001/api/matchs/507f1f77bcf86cd799439060/score" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 13,
    "score2": 10
  }'

# Finale
curl -X PATCH "http://localhost:3001/api/matchs/507f1f77bcf86cd799439070/score" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 13,
    "score2": 12
  }'

# Petite-finale
curl -X PATCH "http://localhost:3001/api/matchs/507f1f77bcf86cd799439071/score" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 12,
    "score2": 10
  }'
```

---

### Étape 7 : Enregistrer les résultats

```bash
curl -X POST http://localhost:3001/api/resultats \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "competition": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme",
    "vainqueur": "507f1f77bcf86cd799439012",
    "deuxieme": "507f1f77bcf86cd799439016",
    "troisieme": "507f1f77bcf86cd799439017",
    "quatrieme": "507f1f77bcf86cd799439018"
  }'
```

---

### Étape 8 : Voir les résultats finaux

```bash
# Résultats du bracket
curl -X GET "http://localhost:3001/api/bracket/results?competitionId=507f1f77bcf86cd799439013&categorie=individuHomme" \
  -H "Content-Type: application/json"

# Classement global
curl -X GET "http://localhost:3001/api/classements?page=1&limit=20" \
  -H "Content-Type: application/json"
```

---

## Calculs d'Exemples

### Exemple 1 : Joueur qui finit 1er

```
Joueur : Dupont Jean
- Poules : 1er de sa poule (3 victoires) = 6 points poules
- Quarts : Victoire → +15 points
- Demi-finales : Victoire → +20 points
- Finale : Victoire → +100 points (1er)

Total = 100 + 15 + 20 = 135 points
```

---

### Exemple 2 : Joueur qui finit 2e

```
Joueur : Martin Pierre
- Poules : 1er de sa poule (3 victoires) = 6 points poules
- Quarts : Victoire → +15 points
- Demi-finales : Victoire → +20 points
- Finale : Défaite → +75 points (2e)

Total = 75 + 15 + 20 = 110 points
```

---

### Exemple 3 : Joueur qui finit 3e

```
Joueur : Nantes Paul
- Poules : 2e de sa poule (2 victoires) = 4 points poules
- Quarts : Victoire → +15 points
- Demi-finales : Victoire → +20 points
- Petite-finale : Victoire → +50 points (3e)

Total = 50 + 15 + 20 = 85 points
```

---

### Exemple 4 : Joueur éliminé au 1er tour

```
Joueur : Rennes Jacques
- Poules : 1er de sa poule (3 victoires) = 6 points poules
- Quarts : Défaite → 0 points

Total = 0 points
(En poules uniquement : 6 points, mais ne compte pas dans le système final)
```

---

## Cas Particuliers

### Tiebreak en Poule

Si deux joueurs ont le même nombre de victoires :

1. **Différentiel** : pointsPour - pointsContre (ex: 39-21 = 18)
2. **Points marqués** : si encore égalité

**Exemple :**
```
Joueur A : 3 victoires, 39 points pour, 21 contre → différentiel +18
Joueur B : 3 victoires, 38 points pour, 20 contre → différentiel +18
→ Joueur A gagne sur les points marqués (39 > 38)
```

---

### Promotion Automatique

Si un qualifié ne peut pas participer :

```
Poule 1 :
  1er : Dupont Jean (qualifié) → défaillance
  2e : Martin Pierre → prend sa place automatiquement
  3e : Nantes Paul
```

---

## Variations Possibles

### Système Intensif (Points augmentés)

```bash
curl -X POST http://localhost:3001/api/bracket/simulate-points \
  -H "Content-Type: application/json" \
  -d '{
    "position": 1,
    "phases": {
      "quarts": true,
      "demi-finales": true,
      "finale": true,
      "petite-finale": false
    }
  }'
```

Avec barème intensif :
- 1er : 150 points
- Points phases : 15 + 20 + 30 = 65 points
- **Total : 215 points**

---

**Fin des exemples pratiques**

Ces exemples peuvent être adaptés et utilisés dans Postman, Insomnia, ou tout autre client API.
