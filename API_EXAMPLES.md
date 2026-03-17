# Exemples d'utilisation API - PÉCO et Algorithme DOUZE

## 1. Gestion des inscriptions avec PÉCO

### Créer une inscription - Cas normal
```bash
curl -X POST http://localhost:3000/api/inscriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
    "categorieInscrite": "individuHomme"
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Inscription confirmée avec succès",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "competition": "66a7b1c2d3e4f5g6h7i8j9k0",
    "joueur": "507f1f77bcf86cd799439012",
    "categorieInscrite": "individuHomme",
    "statut": "confirmée",
    "positionListeAttente": null,
    "dateInscription": "2026-03-17T10:30:00Z"
  }
}
```

### Tentative d'inscription double - Violer la règle PÉCO
```bash
curl -X POST http://localhost:3000/api/inscriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SAME_TOKEN" \
  -d '{
    "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
    "categorieInscrite": "individuFemme"
  }'
```

**Réponse d'erreur:**
```json
{
  "success": false,
  "message": "Vous êtes déjà inscrit à cette compétition (Règle PÉCO: 1 inscription par joueur maximum)"
}
```

### Inscription en liste d'attente - Quota atteint
```bash
curl -X POST http://localhost:3000/api/inscriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
    "categorieInscrite": "individuHomme"
  }'
```

**Réponse (quota atteint):**
```json
{
  "success": true,
  "message": "Quota atteint. Vous êtes en liste d'attente (position 3)",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "competition": "66a7b1c2d3e4f5g6h7i8j9k0",
    "joueur": "507f1f77bcf86cd799439014",
    "categorieInscrite": "individuHomme",
    "statut": "en attente",
    "positionListeAttente": 3,
    "dateInscription": "2026-03-17T10:35:00Z"
  }
}
```

## 2. Gestion des quotas

### Consulter les statistiques d'une compétition
```bash
curl -X GET "http://localhost:3000/api/inscriptions/stats?competitionId=66a7b1c2d3e4f5g6h7i8j9k0" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse:**
```json
{
  "success": true,
  "data": {
    "individuHomme": {
      "inscrits": 12,
      "listeAttente": 3,
      "quota": 12,
      "disponible": 0
    },
    "individuFemme": {
      "inscrits": 8,
      "listeAttente": 0,
      "quota": 10,
      "disponible": 2
    },
    "junior": {
      "inscrits": 0,
      "listeAttente": 0,
      "quota": 0,
      "disponible": 0
    },
    "doublette": {
      "inscrits": 0,
      "listeAttente": 0,
      "quota": 0,
      "disponible": 0
    }
  }
}
```

### Annuler une inscription - Cas 1: Promotion de liste d'attente
```bash
curl -X PATCH http://localhost:3000/api/inscriptions/507f1f77bcf86cd799439011/cancel \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse:**
```json
{
  "success": true,
  "message": "Inscription annulée avec succès",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "statut": "annulée",
    "positionListeAttente": null
  }
}
```

**Effet sur les données:**
- Joueur à la position 1 de la liste d'attente est promu à "confirmée"
- Compteur: inscrits reste 12, listeAttente passe de 3 à 2
- Les positions 2 et 3 deviennent 1 et 2

## 3. Génération de poules - Algorithme DOUZE

### Générer les poules
```bash
curl -X POST http://localhost:3000/api/poules/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
    "categorie": "individuHomme"
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "4 poules générées avec succès",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "competition": "66a7b1c2d3e4f5g6h7i8j9k0",
      "categorie": "individuHomme",
      "numero": 1,
      "participants": [
        {
          "_id": "507f1f77bcf86cd799439020",
          "nom": "Dupont",
          "prenom": "Jean"
        },
        {
          "_id": "507f1f77bcf86cd799439021",
          "nom": "Martin",
          "prenom": "Pierre"
        },
        {
          "_id": "507f1f77bcf86cd799439022",
          "nom": "Bernard",
          "prenom": "Luc"
        },
        {
          "_id": "507f1f77bcf86cd799439023",
          "nom": "Thomas",
          "prenom": "Marc"
        },
        {
          "_id": "507f1f77bcf86cd799439024",
          "nom": "Durand",
          "prenom": "Claude"
        },
        {
          "_id": "507f1f77bcf86cd799439025",
          "nom": "Michel",
          "prenom": "André"
        },
        {
          "_id": "507f1f77bcf86cd799439026",
          "nom": "Garcia",
          "prenom": "José"
        },
        {
          "_id": "507f1f77bcf86cd799439027",
          "nom": "Rodriguez",
          "prenom": "Carlos"
        },
        {
          "_id": "507f1f77bcf86cd799439028",
          "nom": "Williams",
          "prenom": "David"
        },
        {
          "_id": "507f1f77bcf86cd799439029",
          "nom": "Jones",
          "prenom": "Michael"
        },
        {
          "_id": "507f1f77bcf86cd799439030",
          "nom": "Brown",
          "prenom": "James"
        },
        {
          "_id": "507f1f77bcf86cd799439031",
          "nom": "Miller",
          "prenom": "Robert"
        }
      ],
      "matchs": [
        "507f1f77bcf86cd799439032",
        "507f1f77bcf86cd799439033",
        // ... 64 matchs au total pour la poule (C(12,2) = 66 matchs)
      ],
      "statut": "en attente"
    },
    // ... Poule 2, 3, 4
  ]
}
```

### Récupérer les poules d'une compétition
```bash
curl -X GET "http://localhost:3000/api/poules/competition/66a7b1c2d3e4f5g6h7i8j9k0?categorie=individuHomme" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Obtenir le classement d'une poule
```bash
curl -X GET http://localhost:3000/api/matchs/poule/507f1f77bcf86cd799439015/classement \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse:**
```json
{
  "success": true,
  "data": [
    {
      "rang": 1,
      "joueur": {
        "_id": "507f1f77bcf86cd799439020",
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "victoires": 11,
      "points": 22,
      "pointsPour": 143,
      "pointsContre": 87,
      "differentiel": 56
    },
    {
      "rang": 2,
      "joueur": {
        "_id": "507f1f77bcf86cd799439021",
        "nom": "Martin",
        "prenom": "Pierre"
      },
      "victoires": 10,
      "points": 20,
      "pointsPour": 139,
      "pointsContre": 92,
      "differentiel": 47
    },
    {
      "rang": 3,
      "joueur": {
        "_id": "507f1f77bcf86cd799439022",
        "nom": "Bernard",
        "prenom": "Luc"
      },
      "victoires": 9,
      "points": 18,
      "pointsPour": 135,
      "pointsContre": 98,
      "differentiel": 37
    }
    // ... Reste de la poule
  ]
}
```

## 4. Gestion des matchs

### Mettre à jour les scores d'un match
```bash
curl -X PUT http://localhost:3000/api/matchs/507f1f77bcf86cd799439032 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "score1": 13,
    "score2": 8,
    "statut": "terminé",
    "dateHeureDebut": "2026-06-15T10:00:00Z",
    "dateHeureFin": "2026-06-15T10:45:00Z"
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Match mis à jour avec succès",
  "data": {
    "_id": "507f1f77bcf86cd799439032",
    "competition": "66a7b1c2d3e4f5g6h7i8j9k0",
    "poule": "507f1f77bcf86cd799439015",
    "joueur1": {
      "_id": "507f1f77bcf86cd799439020",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "joueur2": {
      "_id": "507f1f77bcf86cd799439021",
      "nom": "Martin",
      "prenom": "Pierre"
    },
    "score1": 13,
    "score2": 8,
    "vainqueur": {
      "_id": "507f1f77bcf86cd799439020",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "phase": "poules",
    "statut": "terminé",
    "numeroMatch": 1,
    "dateHeureDebut": "2026-06-15T10:00:00Z",
    "dateHeureFin": "2026-06-15T10:45:00Z"
  }
}
```

### Récupérer tous les matchs d'une compétition
```bash
curl -X GET "http://localhost:3000/api/matchs/competition/66a7b1c2d3e4f5g6h7i8j9k0?phase=poules&statut=terminé"
```

## 5. Tableau final éliminatoire

### Générer le tableau final (Quarts de finale)
```bash
curl -X POST http://localhost:3000/api/poules/tableau-final \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
    "categorie": "individuHomme",
    "qualifies": [
      "507f1f77bcf86cd799439020",
      "507f1f77bcf86cd799439021",
      "507f1f77bcf86cd799439040",
      "507f1f77bcf86cd799439041",
      "507f1f77bcf86cd799439050",
      "507f1f77bcf86cd799439051",
      "507f1f77bcf86cd799439060",
      "507f1f77bcf86cd799439061"
    ]
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Tableau final généré avec 15 matchs",
  "data": [
    {
      "phase": "quarts",
      "joueur1": "507f1f77bcf86cd799439020",
      "joueur2": "507f1f77bcf86cd799439041",
      "statut": "à venir"
    },
    {
      "phase": "quarts",
      "joueur1": "507f1f77bcf86cd799439021",
      "joueur2": "507f1f77bcf86cd799439040",
      "statut": "à venir"
    }
    // ... Quarts, demi-finales, finale, petite-finale
  ]
}
```

## 6. Suppression des poules

### Supprimer les poules (avant la génération du tableau final)
```bash
curl -X DELETE http://localhost:3000/api/poules/delete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
    "categorie": "individuHomme"
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Poules supprimées avec succès",
  "data": {
    "success": true,
    "nombrePoulesSupprimees": 4
  }
}
```

## Notes importantes

### Ordre de traitement recommandé
1. Créer la compétition avec formatPoules et quotas
2. Ouvrir les inscriptions
3. Attendre la fermeture des inscriptions
4. Générer les poules (seuls les confirmés)
5. Organiser les matchs et saisir les résultats
6. Calculer les classements
7. Générer le tableau final avec les qualifiés
8. Poursuivre avec les phases éliminatoires

### Limites d'une opération

**Génération de poules:**
- Nombre de participants doit être divisible par le format
- Impossible de générer si des poules existent déjà

**Annulation d'inscription:**
- Impossible si la poule est déjà générée
- Elle supprime la référence de poule si elle existe

**Suppression de poules:**
- Impossible si des matchs sont en cours ou terminés
- Réinitialise les références dans les inscriptions
