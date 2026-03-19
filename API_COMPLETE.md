# Documentation Complète API Palets

## Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Authentification](#authentification)
3. [Rôles et Autorisations](#rôles-et-autorisations)
4. [Endpoints d'Authentification](#endpoints-dauthentification)
5. [Endpoints Clubs](#endpoints-clubs)
6. [Endpoints Joueurs](#endpoints-joueurs)
7. [Endpoints Compétitions](#endpoints-compétitions)
8. [Endpoints Inscriptions](#endpoints-inscriptions)
9. [Endpoints Poules](#endpoints-poules)
10. [Endpoints Matchs](#endpoints-matchs)
11. [Endpoints Résultats](#endpoints-résultats)
12. [Endpoints Classements](#endpoints-classements)
13. [Endpoints Emails](#endpoints-emails)
14. [Codes d'Erreur](#codes-derreur)
15. [Règles Métier](#règles-métier)

---

## Vue d'ensemble

**API de Gestion de Compétitions de Palets**

Système complet de gestion de compétitions de palets avec :
- Gestion des joueurs et clubs
- Organisation de compétitions
- Système d'inscription automatisé
- Génération de poules
- Gestion des matchs et scores
- Enregistrement des résultats
- Classements en temps réel
- Notifications par email

**Base URL :** `http://localhost:3001/api` (développement)

**Version API :** 1.0.0

**Framework :** Express.js + Node.js

**Base de données :** MongoDB

---

## Authentification

### JWT Token

Tous les endpoints sécurisés utilisent JWT (JSON Web Tokens).

**Format :** `Authorization: Bearer <token>`

**Exemple :**
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
     http://localhost:3001/api/auth/me
```

### Extraction du Token

Le token doit être envoyé dans le header `Authorization` avec le préfixe `Bearer `.

**Erreurs d'authentification :**
```json
{
  "success": false,
  "message": "Token manquant ou invalide"
}
```

### Durée de validité

- Tokens JWT ne doivent pas expirer automatiquement
- L'utilisateur reste connecté jusqu'à la suppression du token
- Recommandé : Implémenter une déconnexion automatique côté client

---

## Rôles et Autorisations

### 3 rôles disponibles

| Rôle | Description | Permissions |
|------|-------------|-----------|
| **admin** | Administrateur système | Accès complet à toutes les ressources |
| **club** | Responsable de club | Gestion de son club, inscriptions, ses compétitions |
| **joueur** | Joueur | Lecture publique, gestion de son profil, inscription |

### Middleware de contrôle

```javascript
// Tous les endpoints sécurisés
@protect              // Vérifie l'authentification
@authorize('admin')   // Vérifie le rôle (optionnel)
```

### Limitations par rôle

**Club :**
- Peut seulement gérer ses propres compétitions
- Peut seulement modifier ses propres données
- Vérifié via `competition.clubOrganisateur`

**Joueur :**
- Peut seulement consulter son propre profil
- Peut seulement annuler ses propres inscriptions
- Peut s'inscrire à des compétitions

---

## Endpoints d'Authentification

**Base Path :** `/api/auth`

### POST `/joueur/register`

Enregistrement d'un nouveau joueur.

**Authentification :** Non requise

**Request Body :**
```json
{
  "nom": "Dupont",
  "prenom": "Jean",
  "email": "jean.dupont@example.com",
  "password": "SecurePassword123",
  "dateNaissance": "1990-05-15",
  "nationalite": "Française",
  "mainForte": "droitier",
  "categorie": "homme"
}
```

**Fields :**
- `nom` *(string, requis)* - Nom du joueur
- `prenom` *(string, requis)* - Prénom du joueur
- `email` *(email, requis, unique)* - Email
- `password` *(string, requis, min 6 chars)* - Mot de passe
- `dateNaissance` *(date, requis)* - Date de naissance
- `nationalite` *(string)* - Nationalité
- `mainForte` *(enum, requis)* - `droitier` | `gaucher` | `ambidextre`
- `categorie` *(enum, requis)* - `homme` | `femme` | `junior`

**Response (201) :**
```json
{
  "success": true,
  "message": "Joueur inscrit avec succès",
  "data": {
    "joueur": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com",
      "role": "joueur"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erreurs possibles :**
- `400` - Validation failed
- `400` - "Joueur avec cet email existe déjà"
- `500` - Server error

---

### POST `/joueur/login`

Connexion d'un joueur.

**Authentification :** Non requise

**Request Body :**
```json
{
  "email": "jean.dupont@example.com",
  "password": "SecurePassword123"
}
```

**Response (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "joueur": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com",
      "role": "joueur"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erreurs possibles :**
- `401` - "Aucun compte ne correspond à cet email"
- `401` - "Mot de passe incorrect"
- `400` - "Email et mot de passe requis"

---

### POST `/club/login`

Connexion d'un club.

**Authentification :** Non requise

**Request Body :**
```json
{
  "email": "contact@club.com",
  "password": "SecurePassword123"
}
```

**Response (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "club": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Club de Palets de Nantes",
      "email": "contact@club.com",
      "role": "club"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erreurs possibles :**
- `401` - "Aucun compte ne correspond à cet email"
- `401` - "Mot de passe incorrect"
- `400` - "Email et mot de passe requis"

---

### POST `/admin/login`

Connexion d'un administrateur.

**Authentification :** Non requise

**Request Body :**
```json
{
  "email": "admin@davidjeux.com",
  "password": "AdminPassword123"
}
```

**Response (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "admin": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Administrateur",
      "email": "admin@davidjeux.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Erreurs possibles :**
- `401` - "Aucun compte ne correspond à cet email"
- `401` - "Mot de passe incorrect"
- `400` - "Email et mot de passe requis"

---

### GET `/me`

Récupérer le profil de l'utilisateur connecté.

**Authentification :** Requise (tous les rôles)

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@example.com",
    "role": "joueur",
    "categorie": "homme",
    "dateNaissance": "1990-05-15",
    "clubs": ["507f1f77bcf86cd799439012"],
    "pointsTotal": 250
  }
}
```

**Erreurs possibles :**
- `401` - Non authentifié
- `404` - Utilisateur non trouvé

---

### PUT `/admin/update`

Mettre à jour le profil d'un administrateur.

**Authentification :** Requise (admin uniquement)

**Request Body :**
```json
{
  "nom": "Nouveau Nom",
  "email": "newemail@davidjeux.com",
  "currentPassword": "CurrentPassword123",
  "newPassword": "NewPassword123"
}
```

**Fields :**
- `nom` *(string, optionnel)* - Nouveau nom
- `email` *(email, optionnel)* - Nouvel email
- `currentPassword` *(string, requis si newPassword)* - Mot de passe actuel
- `newPassword` *(string, optionnel, min 6 chars)* - Nouveau mot de passe

**Response (200) :**
```json
{
  "success": true,
  "message": "Admin mis à jour avec succès",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "nom": "Nouveau Nom",
    "email": "newemail@davidjeux.com"
  }
}
```

**Erreurs possibles :**
- `401` - Non authentifié ou non admin
- `400` - "Mot de passe actuel incorrect"
- `400` - "Email déjà utilisé"

---

## Endpoints Clubs

**Base Path :** `/api/clubs`

### POST `/`

Créer un nouveau club.

**Authentification :** Requise (admin uniquement)

**Request Body :**
```json
{
  "nom": "Club de Palets de Nantes",
  "email": "contact@club-palets-nantes.com",
  "password": "SecurePassword123",
  "region": "Pays de la Loire",
  "departement": "Loire-Atlantique",
  "ville": "Nantes",
  "contactReferent": "Jean Dupont"
}
```

**Fields :**
- `nom` *(string, requis)* - Nom du club
- `email` *(email, requis, unique)* - Email
- `password` *(string, requis, min 6 chars)* - Mot de passe
- `region` *(string, requis)* - Région
- `departement` *(string, requis)* - Département
- `ville` *(string)* - Ville
- `contactReferent` *(string)* - Nom du responsable

**Response (201) :**
```json
{
  "success": true,
  "message": "Club créé avec succès",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "nom": "Club de Palets de Nantes",
    "email": "contact@club-palets-nantes.com",
    "region": "Pays de la Loire",
    "departement": "Loire-Atlantique",
    "ville": "Nantes",
    "role": "club",
    "active": true
  }
}
```

---

### GET `/`

Lister tous les clubs actifs.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer, default: 1)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats par page
- `search` *(string)* - Recherche par nom ou ville (regex)
- `region` *(string)* - Filtrer par région
- `departement` *(string)* - Filtrer par département

**Exemple :**
```bash
GET /api/clubs?region=Pays%20de%20la%20Loire&page=1&limit=10
```

**Response (200) :**
```json
{
  "success": true,
  "count": 10,
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "totalPages": 15,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Club de Palets de Nantes",
      "email": "contact@club-palets-nantes.com",
      "region": "Pays de la Loire",
      "departement": "Loire-Atlantique",
      "ville": "Nantes",
      "contactReferent": "Jean Dupont",
      "active": true
    }
  ]
}
```

---

### GET `/:id`

Récupérer les détails d'un club.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "nom": "Club de Palets de Nantes",
    "email": "contact@club-palets-nantes.com",
    "region": "Pays de la Loire",
    "departement": "Loire-Atlantique",
    "ville": "Nantes",
    "contactReferent": "Jean Dupont",
    "active": true,
    "createdAt": "2026-03-01T10:00:00.000Z"
  }
}
```

---

### GET `/:id/joueurs`

Récupérer les joueurs d'un club.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer, default: 1)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats par page

**Response (200) :**
```json
{
  "success": true,
  "count": 25,
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 25
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439012",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com",
      "categorie": "homme",
      "pointsTotal": 250
    }
  ]
}
```

---

### PUT `/:id`

Mettre à jour un club.

**Authentification :** Requise (admin ou propriétaire du club)

**Request Body :**
```json
{
  "nom": "Club de Palets Nantes Atlantique",
  "ville": "Saint-Herblain",
  "contactReferent": "Pierre Martin"
}
```

**Response (200) :** Club mis à jour

**Erreurs possibles :**
- `403` - Non autorisé
- `404` - Club non trouvé

---

### DELETE `/:id`

Supprimer (désactiver) un club.

**Authentification :** Requise (admin uniquement)

**Response (200) :**
```json
{
  "success": true,
  "message": "Club supprimé avec succès"
}
```

**Erreurs possibles :**
- `403` - Non autorisé
- `404` - Club non trouvé

---

## Endpoints Joueurs

**Base Path :** `/api/joueurs`

### GET `/`

Lister tous les joueurs actifs.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `search` *(string)* - Recherche par nom ou prénom
- `categorie` *(string)* - Filtrer par catégorie : `homme|femme|junior`
- `club` *(string)* - Filtrer par ID de club

**Exemple :**
```bash
GET /api/joueurs?categorie=homme&page=1&limit=20
```

**Response (200) :**
```json
{
  "success": true,
  "count": 20,
  "pagination": {
    "total": 500,
    "page": 1,
    "limit": 20,
    "totalPages": 25
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439012",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com",
      "categorie": "homme",
      "dateNaissance": "1990-05-15",
      "mainForte": "droitier",
      "nationalite": "Française",
      "clubs": [
        {
          "id": "507f1f77bcf86cd799439011",
          "nom": "Club de Palets de Nantes"
        }
      ],
      "pointsTotal": 250,
      "pointsTop9": 150,
      "nombreVictoires": 5,
      "nombreCompetitions": 15,
      "active": true
    }
  ]
}
```

---

### GET `/:id`

Récupérer les détails d'un joueur.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@example.com",
    "categorie": "homme",
    "dateNaissance": "1990-05-15",
    "mainForte": "droitier",
    "nationalite": "Française",
    "clubs": [
      {
        "id": "507f1f77bcf86cd799439011",
        "nom": "Club de Palets de Nantes",
        "region": "Pays de la Loire"
      }
    ],
    "pointsTotal": 250,
    "pointsTop9": 150,
    "nombreVictoires": 5,
    "nombreCompetitions": 15,
    "createdAt": "2026-01-15T08:30:00.000Z"
  }
}
```

---

### PUT `/:id`

Mettre à jour le profil d'un joueur.

**Authentification :** Requise (joueur peut modifier son propre profil, admin peut modifier tous)

**Request Body :**
```json
{
  "nom": "Dupont",
  "prenom": "Jean",
  "dateNaissance": "1990-05-15",
  "nationalite": "Française",
  "mainForte": "droitier"
}
```

**Response (200) :** Joueur mis à jour

**Erreurs possibles :**
- `403` - Joueur ne peut modifier que son propre profil
- `404` - Joueur non trouvé

---

### DELETE `/:id`

Supprimer (désactiver) un joueur.

**Authentification :** Requise (admin uniquement)

**Response (200) :**
```json
{
  "success": true,
  "message": "Joueur supprimé avec succès"
}
```

---

### POST `/:id/clubs`

Ajouter un club à un joueur.

**Authentification :** Requise (joueur ou admin)

**Request Body :**
```json
{
  "clubId": "507f1f77bcf86cd799439011"
}
```

**Règles métier :**
- Max 3 clubs par joueur
- Pas de doublons

**Response (200) :**
```json
{
  "success": true,
  "message": "Club ajouté avec succès",
  "data": {
    "joueur": {...},
    "clubs": [...]
  }
}
```

**Erreurs possibles :**
- `400` - "Joueur a déjà atteint le maximum de 3 clubs"
- `400` - "Joueur est déjà associé à ce club"

---

### DELETE `/:id/clubs`

Retirer un club d'un joueur.

**Authentification :** Requise (joueur ou admin)

**Request Body :**
```json
{
  "clubId": "507f1f77bcf86cd799439011"
}
```

**Response (200) :** Joueur mis à jour avec clubs

---

## Endpoints Compétitions

**Base Path :** `/api/competitions`

### POST `/`

Créer une nouvelle compétition.

**Authentification :** Requise (admin, club)

**File Upload :**
- `affiche` *(image, optional)* - Poster de la compétition

**Request Body :**
```json
{
  "nomEvenement": "Championnat Régional 2026",
  "ville": "Rennes",
  "date": "2026-06-15",
  "nombrePlaces": 128,
  "clubOrganisateur": "507f1f77bcf86cd799439011",
  "statut": "à venir",
  "categories": {
    "individuHomme": { "quota": 32, "pointsAttribues": { "premier": 20, "deuxieme": 15, "troisieme": 10, "quatrieme": 5 } },
    "individuFemme": { "quota": 16, "pointsAttribues": { "premier": 20, "deuxieme": 15, "troisieme": 10, "quatrieme": 5 } },
    "junior": { "quota": 16, "pointsAttribues": { "premier": 15, "deuxieme": 10, "troisieme": 5, "quatrieme": 0 } }
  }
}
```

**Fields :**
- `nomEvenement` *(string, requis)* - Nom de la compétition
- `ville` *(string, requis)* - Ville
- `date` *(date, requis)* - Date de la compétition
- `nombrePlaces` *(integer, requis, min 1)* - Nombre de places totales
- `clubOrganisateur` *(ID, auto-filled pour clubs)* - ID du club organisateur
- `statut` *(string)* - Statut : `à venir|en cours|terminé|annulé`
- `categories` *(object)* - Configuration des catégories

**Response (201) :**
```json
{
  "success": true,
  "message": "Compétition créée avec succès",
  "data": {
    "id": "507f1f77bcf86cd799439013",
    "nomEvenement": "Championnat Régional 2026",
    "ville": "Rennes",
    "date": "2026-06-15",
    "nombrePlaces": 128,
    "clubOrganisateur": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Club de Palets de Rennes"
    },
    "statut": "à venir",
    "categories": {...},
    "affiche": "uploads/affiche_507f1f77bcf86cd799439013.jpg"
  }
}
```

---

### GET `/`

Lister toutes les compétitions actives.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer, default: 1)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `ville` *(string)* - Filtrer par ville
- `search` *(string)* - Recherche par nom ou ville
- `statut` *(string)* - Filtrer par statut
- `dateDebut` *(date)* - Compétitions à partir de cette date
- `dateFin` *(date)* - Compétitions jusqu'à cette date

**Exemple :**
```bash
GET /api/competitions?ville=Rennes&statut=à venir&page=1
```

**Response (200) :**
```json
{
  "success": true,
  "count": 10,
  "pagination": {
    "total": 45,
    "page": 1,
    "limit": 10
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439013",
      "nomEvenement": "Championnat Régional 2026",
      "ville": "Rennes",
      "date": "2026-06-15",
      "nombrePlaces": 128,
      "clubOrganisateur": {
        "id": "507f1f77bcf86cd799439011",
        "nom": "Club de Palets de Rennes"
      },
      "statut": "à venir",
      "affiche": "uploads/affiche_507f1f77bcf86cd799439013.jpg"
    }
  ]
}
```

---

### GET `/:id`

Récupérer les détails d'une compétition.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439013",
    "nomEvenement": "Championnat Régional 2026",
    "ville": "Rennes",
    "date": "2026-06-15",
    "nombrePlaces": 128,
    "clubOrganisateur": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Club de Palets de Rennes"
    },
    "statut": "à venir",
    "categories": {
      "individuHomme": {
        "quota": 32,
        "inscrits": 28,
        "listeAttente": 4,
        "pointsAttribues": {...}
      }
    },
    "affiche": "uploads/affiche_507f1f77bcf86cd799439013.jpg"
  }
}
```

---

### PUT `/:id`

Mettre à jour une compétition.

**Authentification :** Requise (admin ou club organisateur)

**File Upload :** `affiche` *(optionnel)*

**Request Body :**
```json
{
  "nomEvenement": "Championnat Régional 2026 - Édition Spéciale",
  "statut": "en cours"
}
```

**Response (200) :** Compétition mise à jour

**Erreurs possibles :**
- `403` - Club ne peut modifier que ses propres compétitions
- `404` - Compétition non trouvée

---

### DELETE `/:id`

Supprimer (désactiver) une compétition.

**Authentification :** Requise (admin ou club organisateur)

**Response (200) :**
```json
{
  "success": true,
  "message": "Compétition supprimée avec succès"
}
```

---

## Endpoints Inscriptions

**Base Path :** `/api/inscriptions`

### POST `/`

Inscrire un joueur à une compétition.

**Authentification :** Requise (joueur, admin)

**Request Body :**
```json
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorieInscrite": "individuHomme",
  "partenaire": "507f1f77bcf86cd799439015"
}
```

**Fields :**
- `competitionId` *(ID, requis)* - ID de la compétition
- `categorieInscrite` *(enum, requis)* - `individuHomme|individuFemme|junior|doublette`
- `partenaire` *(ID, requis pour doublette)* - ID du partenaire

**Règles métier (PÉCO) :**
- Un joueur max une inscription par compétition
- Inscriptions confirmées jusqu'au quota
- Reste en liste d'attente si quota atteint
- Promotion auto si quelqu'un se désiste

**Response (201) :**
```json
{
  "success": true,
  "message": "Inscription confirmée",
  "data": {
    "id": "507f1f77bcf86cd799439020",
    "competition": {
      "id": "507f1f77bcf86cd799439013",
      "nomEvenement": "Championnat Régional 2026",
      "ville": "Rennes",
      "date": "2026-06-15"
    },
    "joueur": {
      "id": "507f1f77bcf86cd799439012",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "categorieInscrite": "individuHomme",
    "statut": "confirmée",
    "partenaire": null,
    "positionListeAttente": null
  }
}
```

**Alternative si liste d'attente :**
```json
{
  "success": true,
  "message": "Ajouté à la liste d'attente",
  "data": {
    "statut": "listeAttente",
    "positionListeAttente": 2
  }
}
```

**Erreurs possibles :**
- `400` - "Joueur est déjà inscrit à cette compétition"
- `404` - "Compétition non trouvée"
- `400` - "Catégorie non disponible"

---

### GET `/`

Lister les inscriptions.

**Authentification :** Requise (tous les rôles)

**Comportement :**
- Joueur : voit seulement ses propres inscriptions
- Admin/Club : peut voir toutes les inscriptions

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `competitionId` *(ID)* - Filtrer par compétition
- `statut` *(string)* - Filtrer par statut

**Response (200) :**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "507f1f77bcf86cd799439020",
      "competition": {...},
      "joueur": {...},
      "categorieInscrite": "individuHomme",
      "statut": "confirmée",
      "positionListeAttente": null,
      "createdAt": "2026-03-10T14:30:00.000Z"
    }
  ]
}
```

---

### GET `/stats`

Récupérer les statistiques d'inscription d'une compétition.

**Authentification :** Non requise

**Query Parameters :**
- `competitionId` *(ID, requis)* - ID de la compétition
- `categorie` *(string)* - Catégorie spécifique

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "individuHomme": {
      "inscrits": 28,
      "listeAttente": 4,
      "quota": 32,
      "disponible": 0
    },
    "individuFemme": {
      "inscrits": 12,
      "listeAttente": 0,
      "quota": 16,
      "disponible": 4
    }
  }
}
```

---

### GET `/competition/:competitionId/participants`

Récupérer les participants confirmés d'une compétition.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `categorie` *(string)* - Filtrer par catégorie

**Response (200) :**
```json
{
  "success": true,
  "count": 28,
  "data": [
    {
      "id": "507f1f77bcf86cd799439012",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com",
      "categorie": "homme",
      "clubs": [...],
      "categorieInscrite": "individuHomme"
    }
  ]
}
```

---

### PATCH `/:id/cancel`

Annuler une inscription.

**Authentification :** Requise (joueur ou admin)

**Response (200) :**
```json
{
  "success": true,
  "message": "Inscription annulée avec succès",
  "data": {
    "id": "507f1f77bcf86cd799439020",
    "statut": "annulée",
    "promotionde": null
  }
}
```

**Logique métier :**
- Promeut automatiquement le 1er de la liste d'attente
- Envoie notification à la personne promue

**Erreurs possibles :**
- `403` - Joueur ne peut annuler que ses propres inscriptions
- `404` - Inscription non trouvée

---

## Endpoints Poules

**Base Path :** `/api/poules`

### POST `/generate`

Générer les poules pour une compétition et une catégorie.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme"
}
```

**Fields :**
- `competitionId` *(ID, requis)* - ID de la compétition
- `categorie` *(enum, requis)* - `individuHomme|individuFemme|junior|doublette`

**Logique métier :**
- Récupère tous les participants confirmés
- Divise en poules de 4 joueurs
- Génère les matchs automatiquement
- Statut matchs : "à venir"

**Response (201) :**
```json
{
  "success": true,
  "message": "3 poules générées avec succès",
  "data": [
    {
      "id": "507f1f77bcf86cd799439025",
      "numero": 1,
      "competition": "507f1f77bcf86cd799439013",
      "categorie": "individuHomme",
      "participants": [
        "507f1f77bcf86cd799439012",
        "507f1f77bcf86cd799439016",
        "507f1f77bcf86cd799439017",
        "507f1f77bcf86cd799439018"
      ],
      "matchs": [
        "507f1f77bcf86cd799439030",
        "507f1f77bcf86cd799439031",
        "507f1f77bcf86cd799439032"
      ]
    }
  ]
}
```

---

### POST `/tableau-final`

Générer un tableau final avec les joueurs qualifiés.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme",
  "qualifies": ["507f1f77bcf86cd799439012", "507f1f77bcf86cd799439016"]
}
```

**Fields :**
- `competitionId` *(ID, requis)*
- `categorie` *(enum, requis)*
- `qualifies` *(array[ID], requis, non-vide)* - IDs des joueurs qualifiés

**Response (201) :** Matchs du tableau final générés

---

### DELETE `/delete`

Supprimer toutes les poules d'une catégorie.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "competitionId": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme"
}
```

**Response (200) :**
```json
{
  "success": true,
  "message": "3 poules supprimées avec succès"
}
```

---

### GET `/competition/:competitionId`

Récupérer toutes les poules d'une compétition.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `categorie` *(string)* - Filtrer par catégorie

**Response (200) :**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "507f1f77bcf86cd799439025",
      "numero": 1,
      "competition": "507f1f77bcf86cd799439013",
      "categorie": "individuHomme",
      "participants": [
        {
          "id": "507f1f77bcf86cd799439012",
          "nom": "Dupont",
          "prenom": "Jean"
        }
      ],
      "matchs": [...]
    }
  ]
}
```

---

### GET `/:id`

Récupérer les détails d'une poule.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439025",
    "numero": 1,
    "competition": "507f1f77bcf86cd799439013",
    "categorie": "individuHomme",
    "participants": [...],
    "matchs": [...]
  }
}
```

---

### GET `/:id/classement`

Récupérer le classement d'une poule.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": [
    {
      "rang": 1,
      "joueur": {
        "id": "507f1f77bcf86cd799439012",
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "victoires": 3,
      "points": 6,
      "pointsPour": 39,
      "pointsContre": 21,
      "differentiel": 18
    },
    {
      "rang": 2,
      "joueur": {
        "id": "507f1f77bcf86cd799439016",
        "nom": "Martin",
        "prenom": "Pierre"
      },
      "victoires": 2,
      "points": 4,
      "pointsPour": 34,
      "pointsContre": 27,
      "differentiel": 7
    }
  ]
}
```

**Calcul du classement :**
- Points : 2 par victoire
- Tri : Points (desc), Différentiel (desc), Points pour (desc)

---

## Endpoints Matchs

**Base Path :** `/api/matchs`

### POST `/`

Créer un nouveau match manuellement.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "competition": "507f1f77bcf86cd799439013",
  "poule": "507f1f77bcf86cd799439025",
  "joueur1": "507f1f77bcf86cd799439012",
  "joueur2": "507f1f77bcf86cd799439016",
  "phase": "poules",
  "statut": "à venir",
  "numeroMatch": 1,
  "dateHeureDebut": "2026-06-15T10:00:00Z"
}
```

**Fields :**
- `competition` *(ID, requis)* - ID de la compétition
- `joueur1` *(ID, requis)* - ID du joueur 1
- `joueur2` *(ID, requis)* - ID du joueur 2
- `poule` *(ID)* - ID de la poule
- `phase` *(enum)* - `poules|huitiemes|quarts|demi-finales|finale|petite-finale`
- `statut` *(enum)* - `à venir|en cours|terminé|forfait`
- `numeroMatch` *(integer)* - Numéro du match
- `dateHeureDebut` *(datetime)* - Date/heure de début

**Response (201) :** Match créé avec détails

---

### GET `/`

Lister tous les matchs.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `competition` *(ID)* - Filtrer par compétition
- `phase` *(string)* - Filtrer par phase
- `statut` *(string)* - Filtrer par statut
- `poule` *(ID)* - Filtrer par poule

**Exemple :**
```bash
GET /api/matchs?competition=507f1f77bcf86cd799439013&statut=à venir&page=1
```

**Response (200) :**
```json
{
  "success": true,
  "count": 20,
  "pagination": {
    "total": 66,
    "page": 1,
    "limit": 20,
    "totalPages": 4
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439030",
      "competition": {
        "id": "507f1f77bcf86cd799439013",
        "nomEvenement": "Championnat Régional 2026",
        "ville": "Rennes",
        "date": "2026-06-15"
      },
      "joueur1": {
        "id": "507f1f77bcf86cd799439012",
        "nom": "Dupont",
        "prenom": "Jean"
      },
      "joueur2": {
        "id": "507f1f77bcf86cd799439016",
        "nom": "Martin",
        "prenom": "Pierre"
      },
      "score1": null,
      "score2": null,
      "vainqueur": null,
      "phase": "poules",
      "statut": "à venir",
      "numeroMatch": 1,
      "dateHeureDebut": null,
      "dateHeureFin": null
    }
  ]
}
```

---

### GET `/:id`

Récupérer les détails d'un match.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439030",
    "competition": {...},
    "joueur1": {...},
    "joueur2": {...},
    "score1": 13,
    "score2": 8,
    "vainqueur": {
      "id": "507f1f77bcf86cd799439012",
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

---

### GET `/competition/:competitionId`

Récupérer tous les matchs d'une compétition.

**Authentification :** Non requise

**Query Parameters :**
- `phase` *(string)* - Filtrer par phase
- `statut` *(string)* - Filtrer par statut

**Response (200) :** Matchs filtrés

---

### GET `/poule/:pouleId/classement`

Récupérer le classement d'une poule via endpoint matchs.

**Authentification :** Non requise

**Response (200) :** Classement de la poule

---

### PUT `/:id`

Mettre à jour un match (tous les champs).

**Authentification :** Requise (admin, club)

**Request Body :**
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

**Logique automatique :**
- Détermine le vainqueur basé sur les scores
- Auto-timestamp : `dateHeureDebut` si scores saisis
- Auto-timestamp : `dateHeureFin` si statut = "terminé"

**Response (200) :** Match mis à jour

---

### PATCH `/:id/score`

Mettre à jour uniquement les scores.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "score1": 13,
  "score2": 8
}
```

**Logique automatique :**
- Détermine le vainqueur
- Fixe `dateHeureDebut` si absent
- Change statut "à venir" → "en cours"

**Response (200) :** Match avec scores mis à jour

---

### PATCH `/:id/statut`

Mettre à jour uniquement le statut.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "statut": "terminé"
}
```

**Statuts possibles :** `à venir|en cours|terminé|forfait`

**Logique automatique :**
- Fixe `dateHeureDebut` si statut = "en cours"
- Fixe `dateHureFin` si statut = "terminé"

**Response (200) :** Match avec statut mis à jour

---

### DELETE `/:id`

Supprimer un match.

**Authentification :** Requise (admin, club)

**Restrictions :**
- Impossible si `statut === "terminé"`
- Supprime la référence dans la poule associée

**Response (200) :**
```json
{
  "success": true,
  "message": "Match supprimé avec succès",
  "data": {}
}
```

**Erreur si terminé :**
```json
{
  "success": false,
  "message": "Un match terminé ne peut pas être supprimé"
}
```

---

## Endpoints Résultats

**Base Path :** `/api/resultats`

### POST `/`

Enregistrer les résultats d'une compétition.

**Authentification :** Requise (admin, club)

**File Uploads :**
- `photosVainqueurs` *(images, max 10)* - Photos des vainqueurs
- `photosEvenement` *(images, max 20)* - Photos de l'événement

**Request Body :**
```json
{
  "competition": "507f1f77bcf86cd799439013",
  "categorie": "individuHomme",
  "vainqueur": "507f1f77bcf86cd799439012",
  "deuxieme": "507f1f77bcf86cd799439016",
  "troisieme": "507f1f77bcf86cd799439017",
  "quatrieme": "507f1f77bcf86cd799439018",
  "videoFinale": "https://youtube.com/watch?v=..."
}
```

**Fields :**
- `competition` *(ID, requis)* - ID de la compétition
- `categorie` *(enum, requis)* - Catégorie
- `vainqueur` *(ID, requis)* - ID du vainqueur
- `deuxieme` *(ID)* - ID du 2e
- `troisieme` *(ID)* - ID du 3e
- `quatrieme` *(ID)* - ID du 4e
- `videoFinale` *(URL)* - Lien vidéo

**Logique métier :**
- Un résultat par compétition par catégorie
- Auto-attribue les points (1er: 20pts, 2e: 15pts, 3e: 10pts, 4e: 5pts)
- Met à jour `joueur.pointsTotal`
- Met la compétition en statut "terminé"

**Response (201) :**
```json
{
  "success": true,
  "message": "Résultats enregistrés avec succès",
  "data": {
    "id": "507f1f77bcf86cd799439040",
    "competition": {
      "id": "507f1f77bcf86cd799439013",
      "nomEvenement": "Championnat Régional 2026",
      "ville": "Rennes",
      "date": "2026-06-15"
    },
    "categorie": "individuHomme",
    "vainqueur": {
      "id": "507f1f77bcf86cd799439012",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "deuxieme": {
      "id": "507f1f77bcf86cd799439016",
      "nom": "Martin",
      "prenom": "Pierre"
    },
    "troisieme": {...},
    "quatrieme": {...},
    "photosVainqueurs": [
      "uploads/result_507f1f77bcf86cd799439040_1.jpg"
    ],
    "photosEvenement": [
      "uploads/result_507f1f77bcf86cd799439040_event_1.jpg"
    ],
    "videoFinale": "https://youtube.com/watch?v=..."
  }
}
```

---

### GET `/`

Lister les résultats.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `competition` *(ID)* - Filtrer par compétition
- `categorie` *(string)* - Filtrer par catégorie

**Response (200) :**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "507f1f77bcf86cd799439040",
      "competition": {...},
      "categorie": "individuHomme",
      "vainqueur": {...},
      "deuxieme": {...},
      "troisieme": {...},
      "quatrieme": {...}
    }
  ]
}
```

---

### GET `/:id`

Récupérer les détails d'un résultat.

**Authentification :** Non requise

**Response (200) :** Détails complets du résultat

---

### PUT `/:id`

Mettre à jour un résultat.

**Authentification :** Requise (admin, club)

**File Uploads :** `photosVainqueurs`, `photosEvenement` (optionnels)

**Request Body :** Tous les champs de création

**Logique :**
- Ajoute les nouvelles photos aux existantes (ne remplace pas)
- Peut mettre à jour n'importe quel champ

**Response (200) :** Résultat mis à jour

---

## Endpoints Classements

**Base Path :** `/api/classements`

### GET `/`

Récupérer le classement global.

**Authentification :** Non requise

**Query Parameters :**
- `page` *(integer)* - Numéro de page
- `limit` *(integer)* - Nombre de résultats
- `categorie` *(string)* - Filtrer par catégorie
- `region` *(string)* - Filtrer par région (recherche dans clubs)
- `departement` *(string)* - Filtrer par département

**Exemple :**
```bash
GET /api/classements?categorie=homme&region=Pays%20de%20la%20Loire&page=1&limit=20
```

**Response (200) :**
```json
{
  "success": true,
  "count": 20,
  "pagination": {
    "total": 500,
    "page": 1,
    "limit": 20,
    "totalPages": 25
  },
  "data": [
    {
      "position": 1,
      "joueur": {
        "id": "507f1f77bcf86cd799439012",
        "nom": "Dupont",
        "prenom": "Jean",
        "categorie": "homme",
        "clubs": [
          {
            "id": "507f1f77bcf86cd799439011",
            "nom": "Club de Palets de Nantes"
          }
        ],
        "photo": "uploads/joueur_507f1f77bcf86cd799439012.jpg"
      },
      "points": 250
    },
    {
      "position": 2,
      "joueur": {
        "id": "507f1f77bcf86cd799439016",
        "nom": "Martin",
        "prenom": "Pierre",
        "categorie": "homme",
        "clubs": [],
        "photo": null
      },
      "points": 245
    }
  ]
}
```

---

### POST `/personnalise`

Récupérer le classement pour des joueurs spécifiques.

**Authentification :** Non requise

**Request Body :**
```json
{
  "joueurIds": [
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439016",
    "507f1f77bcf86cd799439017"
  ]
}
```

**Response (200) :**
```json
{
  "success": true,
  "data": [
    {
      "position": 1,
      "joueur": {...},
      "points": 250
    },
    {
      "position": 2,
      "joueur": {...},
      "points": 245
    }
  ]
}
```

---

### GET `/joueur/:joueurId/stats`

Récupérer les statistiques complètes d'un joueur.

**Authentification :** Non requise

**Response (200) :**
```json
{
  "success": true,
  "data": {
    "joueur": {
      "id": "507f1f77bcf86cd799439012",
      "nom": "Dupont",
      "prenom": "Jean",
      "categorie": "homme",
      "clubs": [...],
      "photo": "uploads/joueur_507f1f77bcf86cd799439012.jpg"
    },
    "statistiques": {
      "pointsTotal": 250,
      "pointsTop9": 150,
      "nombreVictoires": 5,
      "nombrePodiums": 8,
      "nombreCompetitions": 15
    },
    "performances": [
      {
        "competition": {
          "id": "507f1f77bcf86cd799439013",
          "nomEvenement": "Championnat Régional 2026",
          "ville": "Rennes",
          "date": "2026-06-15"
        },
        "position": 1,
        "points": 20,
        "categorie": "individuHomme"
      },
      {
        "competition": {...},
        "position": 2,
        "points": 15,
        "categorie": "individuHomme"
      }
    ],
    "top9Performances": [
      {
        "competition": {...},
        "position": 1,
        "points": 20
      }
    ]
  }
}
```

**Détails :**
- `pointsTotal` - Tous les points accumulés
- `pointsTop9` - Somme des 9 meilleures performances
- `nombreVictoires` - Total de 1ers classements
- `nombrePodiums` - Total de podiums (1er, 2e, 3e)
- `nombreCompetitions` - Nombre de compétitions avec résultat
- `performances` - Tous les résultats enregistrés
- `top9Performances` - Les 9 meilleures pour qualification

---

## Endpoints Emails

**Base Path :** `/api/emails`

### POST `/send`

Envoyer un email simple.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "to": "recipient@example.com",
  "subject": "Titre de l'email",
  "text": "Contenu en texte brut",
  "html": "<h1>Contenu HTML</h1>"
}
```

**Fields :**
- `to` *(email, requis)* - Destinataire
- `subject` *(string, requis)* - Sujet
- `text` *(string)* - Corps en texte (si pas HTML)
- `html` *(string)* - Corps en HTML (si pas texte)
- `from` *(email)* - Expéditeur (défaut: config)

**Response (200) :**
```json
{
  "success": true,
  "message": "Email envoyé avec succès",
  "data": {
    "id": "message_id",
    "to": "recipient@example.com",
    "subject": "Titre de l'email"
  }
}
```

---

### POST `/send-bulk`

Envoyer des emails en masse.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "emails": [
    {
      "to": "recipient1@example.com",
      "subject": "Titre 1",
      "text": "Contenu 1"
    },
    {
      "to": "recipient2@example.com",
      "subject": "Titre 2",
      "html": "<h1>Contenu 2</h1>"
    }
  ]
}
```

**Response (200) :**
```json
{
  "success": true,
  "message": "2 email(s) envoyé(s) avec succès, 0 échec(s)",
  "data": {
    "total": 2,
    "successCount": 2,
    "failureCount": 0,
    "results": [
      { "success": true },
      { "success": true }
    ]
  }
}
```

---

### POST `/send-template`

Envoyer un email avec template.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "to": "recipient@example.com",
  "subject": "Notification Compétition",
  "templateData": {
    "title": "Championnat Régional 2026",
    "content": "Vous êtes inscrit avec succès!",
    "buttonText": "Voir détails",
    "buttonUrl": "http://localhost:3000/competition/507f1f77bcf86cd799439013"
  }
}
```

**Response (200) :** Confirmation d'envoi

---

### POST `/notify-competition`

Envoyer notifications pour une compétition.

**Authentification :** Requise (admin, club)

**Request Body :**
```json
{
  "emails": [
    "joueur1@example.com",
    "joueur2@example.com",
    "joueur3@example.com"
  ],
  "competitionName": "Championnat Régional 2026",
  "date": "2026-06-15",
  "ville": "Rennes"
}
```

**Fields :**
- `emails` *(array[email], requis)* - Liste des destinataires
- `competitionName` *(string, requis)* - Nom de la compétition
- `date` *(date)* - Date de la compétition
- `ville` *(string)* - Ville

**Response (200) :**
```json
{
  "success": true,
  "message": "Notifications envoyées avec succès",
  "data": {
    "total": 3,
    "results": [
      { "success": true },
      { "success": true },
      { "success": true }
    ]
  }
}
```

---

### GET `/verify`

Vérifier la configuration email.

**Authentification :** Requise (admin)

**Response (200 ou 500) :**
```json
{
  "success": true,
  "message": "Connexion email vérifiée avec succès"
}
```

---

## Codes d'Erreur

### 400 - Bad Request

**Validation :**
```json
{
  "success": false,
  "message": "Erreurs de validation",
  "errors": [
    {
      "field": "email",
      "message": "Email invalide"
    }
  ]
}
```

**Logique métier :**
```json
{
  "success": false,
  "message": "Description de l'erreur métier"
}
```

### 401 - Unauthorized

**Token manquant :**
```json
{
  "success": false,
  "message": "Token manquant ou invalide"
}
```

**Authentification échouée :**
```json
{
  "success": false,
  "message": "Aucun compte ne correspond à cet email"
}
```

```json
{
  "success": false,
  "message": "Mot de passe incorrect"
}
```

### 403 - Forbidden

```json
{
  "success": false,
  "message": "Non autorisé à accéder à cette ressource"
}
```

### 404 - Not Found

```json
{
  "success": false,
  "message": "Ressource non trouvée"
}
```

### 500 - Server Error

```json
{
  "success": false,
  "message": "Erreur serveur"
}
```

---

## Règles Métier

### 1. Gestion des Joueurs

- **Max 3 clubs** : Un joueur ne peut être associé à plus de 3 clubs
- **Catégories** : homme, femme, junior
- **Mainforte** : droitier, gaucher, ambidextre
- **Modification** : Joueur peut modifier son profil, Admin peut modifier tous
- **Suppression** : Soft delete (active: false)

### 2. Inscriptions (PÉCO)

- **Une seule inscription** : Un joueur max une fois par compétition
- **Quotas par catégorie** : Limite définie par compétition
- **Listes d'attente** : Automatique si quota atteint
- **Promotion automatique** : Quand quelqu'un se désiste
- **Doublettes** : Support pour équipes de 2 joueurs

### 3. Compétitions

- **Catégories** : individuHomme, individuFemme, junior, doublette
- **Statuts** : à venir, en cours, terminé, annulé
- **Quotas** : Par catégorie avec points d'attribution configurables
- **Points** : Défaut 1er:20, 2e:15, 3e:10, 4e:5

### 4. Matchs

- **Phases** : poules, huitièmes, quarts, demi-finales, finale, petite-finale
- **Statuts** : à venir, en cours, terminé, forfait
- **Vainqueur automatique** : Calculé depuis les scores
- **Timestamps** : Date/heure automatiques
- **Protection** : Matchs terminés ne peuvent pas être supprimés

### 5. Classements

- **Points** : 2 par victoire en poule
- **Tri** : Points (desc), Différentiel (desc), Points pour (desc)
- **Top 9** : Meilleurs 9 résultats pour qualification
- **Filtrage** : Par catégorie, région, département

### 6. Sécurité

- **JWT** : Authentification par tokens
- **Bcrypt** : Hachage des mots de passe avec salt
- **Rate limiting** : 100 requêtes par 10 minutes par IP
- **CORS** : Actif pour requêtes cross-origin
- **Helmet** : Headers de sécurité
- **Soft deletes** : Suppression logique (active: false)

---

## Pagination Standard

Tous les endpoints paginés supportent :

```bash
GET /api/resource?page=1&limit=20
```

**Response :**
```json
{
  "success": true,
  "count": 20,
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": [...]
}
```

---

## Upload de Fichiers

**Compétitions :**
- `affiche` - Poster/image (optional)

**Résultats :**
- `photosVainqueurs` - Max 10 images
- `photosEvenement` - Max 20 images

**Stockage :** `/uploads`

---

## Limitations de Taux

- **Limite** : 100 requêtes
- **Fenêtre** : 10 minutes
- **Par** : Adresse IP
- **Message** : "Trop de requêtes depuis cette IP, veuillez réessayer plus tard"

---

## Guide d'Intégration Frontend

### 1. Authentification

```javascript
// Connexion
const response = await fetch('/api/auth/joueur/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const { data, message } = await response.json();
if (response.ok) {
  localStorage.setItem('token', data.token);
}
```

### 2. Requêtes Authentifiées

```javascript
const token = localStorage.getItem('token');
const response = await fetch('/api/joueurs', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### 3. Gestion d'Erreurs

```javascript
if (response.status === 401) {
  // Rediriger vers login
  localStorage.removeItem('token');
  window.location.href = '/login';
} else if (response.status === 403) {
  // Afficher "Non autorisé"
}
```

### 4. Upload de Fichiers

```javascript
const formData = new FormData();
formData.append('affiche', fileInput.files[0]);
formData.append('nomEvenement', 'Championnat 2026');

const response = await fetch('/api/competitions', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
```

---

**Fin de la documentation**

Pour toute question ou correction, contacter le service technique.
