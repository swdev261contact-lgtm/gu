# API CRUD Matchs - Documentation

## Vue d'ensemble

API complète pour la gestion des matchs avec création, lecture, mise à jour (scores et statuts) et suppression.

## Endpoints disponibles

### 1. Créer un match

**POST** `/api/matchs`

Crée un nouveau match manuellement.

**Authentification:** Requise (Admin ou Club organisateur)

**Body:**
```json
{
  "competition": "competition_id",
  "poule": "poule_id",
  "joueur1": "joueur1_id",
  "joueur2": "joueur2_id",
  "phase": "poules",
  "statut": "à venir",
  "numeroMatch": 1,
  "dateHeureDebut": "2026-06-15T10:00:00Z"
}
```

**Champs:**
- `competition` (requis) - ID de la compétition
- `joueur1` (requis) - ID du joueur 1
- `joueur2` (requis) - ID du joueur 2
- `poule` (optionnel) - ID de la poule
- `phase` (optionnel) - Phase du match: `poules`, `huitiemes`, `quarts`, `demi-finales`, `finale`, `petite-finale`
- `statut` (optionnel) - Statut: `à venir`, `en cours`, `terminé`, `forfait`
- `numeroMatch` (optionnel) - Numéro du match
- `dateHeureDebut` (optionnel) - Date et heure de début

**Réponse:**
```json
{
  "success": true,
  "message": "Match créé avec succès",
  "data": {
    "_id": "match_id",
    "competition": {
      "_id": "competition_id",
      "nomEvenement": "Championnat 2026"
    },
    "joueur1": {
      "_id": "joueur1_id",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "joueur2": {
      "_id": "joueur2_id",
      "nom": "Martin",
      "prenom": "Pierre"
    },
    "phase": "poules",
    "statut": "à venir",
    "numeroMatch": 1
  }
}
```

### 2. Lister les matchs

**GET** `/api/matchs`

Récupère tous les matchs avec pagination et filtres.

**Authentification:** Non requise

**Query Parameters:**
- `page` - Numéro de page (défaut: 1)
- `limit` - Nombre de résultats par page (défaut: 10)
- `competition` - Filtrer par ID de compétition
- `phase` - Filtrer par phase
- `statut` - Filtrer par statut
- `poule` - Filtrer par ID de poule

**Exemple:**
```bash
GET /api/matchs?competition=comp_id&phase=poules&statut=à venir&page=1&limit=20
```

**Réponse:**
```json
{
  "success": true,
  "count": 20,
  "pagination": {
    "total": 66,
    "page": 1,
    "limit": 20,
    "totalPages": 4,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": [
    {
      "_id": "match_id",
      "competition": {
        "_id": "competition_id",
        "nomEvenement": "Championnat 2026",
        "ville": "Rennes",
        "date": "2026-06-15T00:00:00.000Z"
      },
      "joueur1": {
        "_id": "joueur1_id",
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "joueur2": {
        "_id": "joueur2_id",
        "nom": "Martin",
        "prenom": "Pierre"
      },
      "score1": null,
      "score2": null,
      "vainqueur": null,
      "phase": "poules",
      "statut": "à venir",
      "numeroMatch": 1
    }
  ]
}
```

### 3. Récupérer un match

**GET** `/api/matchs/:id`

Récupère les détails d'un match spécifique.

**Authentification:** Non requise

**Réponse:**
```json
{
  "success": true,
  "data": {
    "_id": "match_id",
    "competition": {
      "_id": "competition_id",
      "nomEvenement": "Championnat 2026"
    },
    "joueur1": {
      "_id": "joueur1_id",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com"
    },
    "joueur2": {
      "_id": "joueur2_id",
      "nom": "Martin",
      "prenom": "Pierre",
      "email": "pierre.martin@example.com"
    },
    "score1": 13,
    "score2": 8,
    "vainqueur": {
      "_id": "joueur1_id",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "phase": "poules",
    "statut": "terminé",
    "numeroMatch": 1,
    "dateHeureDebut": "2026-06-15T10:00:00.000Z",
    "dateHeureFin": "2026-06-15T10:45:00.000Z"
  }
}
```

### 4. Mettre à jour un match (complet)

**PUT** `/api/matchs/:id`

Met à jour tous les champs d'un match.

**Authentification:** Requise (Admin ou Club organisateur)

**Body:**
```json
{
  "score1": 13,
  "score2": 8,
  "statut": "terminé",
  "dateHeureDebut": "2026-06-15T10:00:00Z",
  "dateHeureFin": "2026-06-15T10:45:00Z",
  "numeroMatch": 1
}
```

**Logique automatique:**
- Si `score1 > score2` → `vainqueur = joueur1`
- Si `score2 > score1` → `vainqueur = joueur2`
- Si égalité → `vainqueur = null`
- Si scores saisis et pas de `dateHeureDebut` → défini automatiquement à maintenant
- Si `statut = "terminé"` et pas de `dateHeureFin` → défini automatiquement à maintenant

**Réponse:**
```json
{
  "success": true,
  "message": "Match mis à jour avec succès",
  "data": {
    "_id": "match_id",
    "joueur1": {...},
    "joueur2": {...},
    "score1": 13,
    "score2": 8,
    "vainqueur": {...},
    "statut": "terminé",
    "dateHeureDebut": "2026-06-15T10:00:00.000Z",
    "dateHeureFin": "2026-06-15T10:45:00.000Z"
  }
}
```

### 5. Mettre à jour les scores

**PATCH** `/api/matchs/:id/score`

Endpoint dédié pour mettre à jour uniquement les scores.

**Authentification:** Requise (Admin ou Club organisateur)

**Body:**
```json
{
  "score1": 13,
  "score2": 8
}
```

**Logique automatique:**
- Détermine automatiquement le vainqueur
- Si `statut = "à venir"` → change en `"en cours"`
- Si pas de `dateHeureDebut` → défini à maintenant

**Réponse:**
```json
{
  "success": true,
  "message": "Scores mis à jour avec succès",
  "data": {
    "_id": "match_id",
    "score1": 13,
    "score2": 8,
    "vainqueur": {...},
    "statut": "en cours"
  }
}
```

### 6. Mettre à jour le statut

**PATCH** `/api/matchs/:id/statut`

Endpoint dédié pour mettre à jour uniquement le statut.

**Authentification:** Requise (Admin ou Club organisateur)

**Body:**
```json
{
  "statut": "terminé"
}
```

**Statuts possibles:**
- `à venir` - Match pas encore commencé
- `en cours` - Match en cours
- `terminé` - Match terminé
- `forfait` - Match annulé/forfait

**Logique automatique:**
- Si `statut = "en cours"` et pas de `dateHeureDebut` → défini à maintenant
- Si `statut = "terminé"` et pas de `dateHeureFin` → défini à maintenant

**Réponse:**
```json
{
  "success": true,
  "message": "Statut du match mis à jour avec succès",
  "data": {
    "_id": "match_id",
    "statut": "terminé",
    "dateHeureFin": "2026-06-15T10:45:00.000Z"
  }
}
```

### 7. Supprimer un match

**DELETE** `/api/matchs/:id`

Supprime un match.

**Authentification:** Requise (Admin ou Club organisateur)

**Restrictions:**
- Impossible de supprimer un match terminé
- Supprime la référence du match dans la poule associée

**Réponse:**
```json
{
  "success": true,
  "message": "Match supprimé avec succès",
  "data": {}
}
```

**Erreur si match terminé:**
```json
{
  "success": false,
  "message": "Un match terminé ne peut pas être supprimé"
}
```

### 8. Matchs par compétition

**GET** `/api/matchs/competition/:competitionId`

Récupère tous les matchs d'une compétition.

**Authentification:** Non requise

**Query Parameters:**
- `phase` - Filtrer par phase
- `statut` - Filtrer par statut

**Exemple:**
```bash
GET /api/matchs/competition/comp_id?phase=poules&statut=terminé
```

### 9. Classement de poule

**GET** `/api/matchs/poule/:pouleId/classement`

Calcule et retourne le classement d'une poule.

**Authentification:** Non requise

**Réponse:**
```json
{
  "success": true,
  "data": [
    {
      "rang": 1,
      "joueur": {
        "_id": "joueur1_id",
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "victoires": 11,
      "points": 22,
      "pointsPour": 143,
      "pointsContre": 87,
      "differentiel": 56
    }
  ]
}
```

## Autorisations

### Admin
- Peut créer, modifier et supprimer tous les matchs
- Accès complet à toutes les compétitions

### Club
- Peut créer, modifier et supprimer les matchs de ses propres compétitions
- Vérifié via `competition.clubOrganisateur`

### Joueur
- Peut consulter tous les matchs (lecture seule)

### Public
- Peut consulter tous les matchs (lecture seule)

## Exemples d'utilisation

### Flux complet d'un match

```bash
# 1. Créer un match
POST /api/matchs
{
  "competition": "comp_id",
  "joueur1": "joueur1_id",
  "joueur2": "joueur2_id",
  "phase": "poules"
}

# 2. Démarrer le match
PATCH /api/matchs/:id/statut
{
  "statut": "en cours"
}

# 3. Mettre à jour les scores
PATCH /api/matchs/:id/score
{
  "score1": 13,
  "score2": 8
}

# 4. Terminer le match
PATCH /api/matchs/:id/statut
{
  "statut": "terminé"
}

# 5. Consulter le classement
GET /api/matchs/poule/:pouleId/classement
```

### Filtrage avancé

```bash
# Tous les matchs en cours d'une compétition
GET /api/matchs?competition=comp_id&statut=en cours

# Tous les matchs de quarts de finale
GET /api/matchs?phase=quarts

# Matchs d'une poule spécifique
GET /api/matchs?poule=poule_id&page=1&limit=20
```

## Messages d'erreur

### 403 - Non autorisé
```json
{
  "success": false,
  "message": "Non autorisé à modifier ce match"
}
```

### 404 - Match non trouvé
```json
{
  "success": false,
  "message": "Match non trouvé"
}
```

### 400 - Validation
```json
{
  "success": false,
  "message": "Erreurs de validation",
  "errors": [
    {
      "field": "score1",
      "message": "score1 doit être un entier positif"
    }
  ]
}
```

### 400 - Match terminé
```json
{
  "success": false,
  "message": "Un match terminé ne peut pas être supprimé"
}
```

## Notes importantes

1. **Calcul automatique du vainqueur** : Le vainqueur est toujours calculé automatiquement en fonction des scores
2. **Gestion des dates** : Les dates de début et fin sont définies automatiquement si non fournies
3. **Protection des matchs terminés** : Un match terminé ne peut plus être supprimé
4. **Cohérence des poules** : La suppression d'un match met à jour automatiquement la poule associée
5. **Points de victoire** : 2 points par victoire dans le classement de poule
