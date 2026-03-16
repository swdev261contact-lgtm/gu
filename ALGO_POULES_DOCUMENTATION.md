# Documentation Algorithme de Génération de Poules et Matchs

## Vue d'ensemble

L'algorithme DOUZE permet de générer automatiquement des poules et matchs pour les compétitions de palets. Il supporte les formats 4, 6, 8 et 12 joueurs par poule.

## Fonctionnalités implémentées

### 1. Système de quotas et liste d'attente

Chaque catégorie de compétition peut avoir un quota maximal d'inscrits :
- Si le quota est atteint, les nouveaux inscrits sont placés en liste d'attente
- Position dans la liste d'attente automatiquement assignée
- Promotion automatique de la liste d'attente quand une place se libère

### 2. Génération de poules

Formats supportés : 4, 6, 8, 12 joueurs par poule

#### Processus :
1. Récupération des participants confirmés
2. Mélange aléatoire des participants
3. Distribution équitable dans les poules
4. Génération automatique des matchs pour chaque poule (tous contre tous)

### 3. Génération de matchs

#### Matchs de poules :
- Tous les joueurs s'affrontent une fois (round-robin)
- Numérotation automatique des matchs
- Association à la poule correspondante

#### Tableau final :
- Support pour 2, 4, 8 ou 16 qualifiés
- Génération automatique des phases éliminatoires
- Phases : huitièmes, quarts, demi-finales, finale, petite-finale

### 4. Classement de poule

Calcul automatique basé sur :
- Nombre de victoires (2 points par victoire)
- Différence de points
- Points marqués (départage)

## Endpoints API

### Poules

#### POST /api/poules/generate
Génère les poules et matchs pour une compétition
```json
{
  "competitionId": "competition_id",
  "categorie": "individuHomme"
}
```

#### GET /api/poules/competition/:competitionId
Récupère toutes les poules d'une compétition
- Paramètre optionnel : `categorie`

#### GET /api/poules/:id
Récupère les détails d'une poule spécifique

#### POST /api/poules/tableau-final
Génère le tableau final éliminatoire
```json
{
  "competitionId": "competition_id",
  "categorie": "individuHomme",
  "qualifies": ["joueur1_id", "joueur2_id", ...]
}
```

#### DELETE /api/poules/delete
Supprime les poules et matchs
```json
{
  "competitionId": "competition_id",
  "categorie": "individuHomme"
}
```

### Matchs

#### GET /api/matchs
Liste tous les matchs avec filtres :
- `competition` : ID de compétition
- `phase` : poules, huitiemes, quarts, demi-finales, finale
- `statut` : à venir, en cours, terminé, forfait
- `poule` : ID de poule

#### GET /api/matchs/competition/:competitionId
Récupère tous les matchs d'une compétition

#### GET /api/matchs/:id
Détails d'un match spécifique

#### PUT /api/matchs/:id
Met à jour un match (scores, statut, horaires)
```json
{
  "score1": 13,
  "score2": 8,
  "statut": "terminé",
  "dateHeureDebut": "2026-06-15T10:00:00Z",
  "dateHeureFin": "2026-06-15T10:45:00Z"
}
```

#### GET /api/matchs/poule/:pouleId/classement
Calcule et retourne le classement d'une poule

### Inscriptions (mises à jour)

#### POST /api/inscriptions
Inscription avec gestion des quotas
- Confirmation automatique si places disponibles
- Liste d'attente si quota atteint
- Position dans la file d'attente

#### PATCH /api/inscriptions/:id/cancel
Annulation avec promotion automatique
- Libère une place
- Promeut le premier de la liste d'attente
- Met à jour les positions dans la file

## Modèles de données

### Competition (mis à jour)
```javascript
{
  categories: {
    individuHomme: {
      active: Boolean,
      quota: Number,        // Quota max d'inscrits
      inscrits: Number,     // Nombre d'inscrits confirmés
      listeAttente: Number  // Nombre en liste d'attente
    },
    // ... autres catégories
  },
  formatPoules: String  // '4', '6', '8', '12', 'aucun'
}
```

### Inscription (mis à jour)
```javascript
{
  statut: String,              // 'confirmée', 'en attente', 'annulée'
  positionListeAttente: Number, // Position si en attente
  poule: ObjectId              // Référence à la poule assignée
}
```

### Poule (nouveau)
```javascript
{
  competition: ObjectId,
  categorie: String,
  numero: Number,
  participants: [ObjectId],
  matchs: [ObjectId],
  statut: String  // 'en attente', 'en cours', 'terminée'
}
```

### Match (nouveau)
```javascript
{
  competition: ObjectId,
  poule: ObjectId,
  phase: String,      // 'poules', 'huitiemes', 'quarts', etc.
  joueur1: ObjectId,
  joueur2: ObjectId,
  score1: Number,
  score2: Number,
  vainqueur: ObjectId,
  statut: String,     // 'à venir', 'en cours', 'terminé', 'forfait'
  numeroMatch: Number,
  dateHeureDebut: Date,
  dateHeureFin: Date
}
```

## Exemple d'utilisation

### 1. Créer une compétition avec quotas
```javascript
POST /api/competitions
{
  "nomEvenement": "Championnat Régional 2026",
  "ville": "Rennes",
  "date": "2026-06-15",
  "nombrePlaces": 48,
  "formatPoules": "12",
  "categories": {
    "individuHomme": {
      "active": true,
      "quota": 48
    },
    "individuFemme": {
      "active": true,
      "quota": 24
    }
  }
}
```

### 2. Inscription de joueurs
```javascript
POST /api/inscriptions
{
  "competitionId": "comp_id",
  "categorieInscrite": "individuHomme"
}
// Réponse : "Inscription confirmée" ou "En liste d'attente (position X)"
```

### 3. Générer les poules
```javascript
POST /api/poules/generate
{
  "competitionId": "comp_id",
  "categorie": "individuHomme"
}
// Génère 4 poules de 12 joueurs avec tous les matchs
```

### 4. Mettre à jour les résultats
```javascript
PUT /api/matchs/:matchId
{
  "score1": 13,
  "score2": 7,
  "statut": "terminé"
}
// Le vainqueur est déterminé automatiquement
```

### 5. Consulter le classement d'une poule
```javascript
GET /api/matchs/poule/:pouleId/classement
// Retourne le classement ordonné avec statistiques
```

### 6. Générer le tableau final
```javascript
POST /api/poules/tableau-final
{
  "competitionId": "comp_id",
  "categorie": "individuHomme",
  "qualifies": [
    "joueur1_id", "joueur2_id", "joueur3_id", "joueur4_id",
    "joueur5_id", "joueur6_id", "joueur7_id", "joueur8_id"
  ]
}
// Génère les quarts de finale
```

## Validation et contraintes

- Le nombre de participants doit être divisible par le format de poule
- Les quotas doivent être définis avant les inscriptions
- Seuls les administrateurs et clubs peuvent générer les poules
- Les matchs terminés ne peuvent pas être supprimés
- La liste d'attente est gérée en FIFO (premier arrivé, premier servi)

## Sécurité

- Authentification requise pour la génération et modification
- Autorisation basée sur les rôles (admin, club)
- Validation des données entrantes
- Protection contre les inscriptions multiples
