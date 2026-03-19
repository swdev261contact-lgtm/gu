# Résumé de l'API - Guide Rapide

## Fichiers de Documentation

1. **API_COMPLETE.md** - Documentation complète et détaillée de tous les endpoints
2. **CRUD_MATCHS_API.md** - Guide spécialisé pour l'API Matchs avec exemples
3. **AUTH_MESSAGES.md** - Documentation des messages d'authentification
4. **API_EXAMPLES.md** - Exemples Postman et cURL

---

## Quick Start

### Base URL
```
http://localhost:3001/api
```

### Headers Standards
```
Content-Type: application/json
Authorization: Bearer <token>
```

---

## Modules Principaux

### 🔐 Authentification (`/api/auth`)
- `POST /joueur/register` - Enregistrer un joueur
- `POST /joueur/login` - Connexion joueur
- `POST /club/login` - Connexion club
- `POST /admin/login` - Connexion admin
- `GET /me` - Profil utilisateur
- `PUT /admin/update` - Mettre à jour admin

### 👥 Joueurs (`/api/joueurs`)
- `GET /` - Lister joueurs
- `GET /:id` - Détails joueur
- `PUT /:id` - Modifier joueur
- `DELETE /:id` - Supprimer joueur
- `POST /:id/clubs` - Ajouter club
- `DELETE /:id/clubs` - Retirer club

### 🏢 Clubs (`/api/clubs`)
- `POST /` - Créer club
- `GET /` - Lister clubs
- `GET /:id` - Détails club
- `PUT /:id` - Modifier club
- `DELETE /:id` - Supprimer club
- `GET /:id/joueurs` - Joueurs du club

### 🏆 Compétitions (`/api/competitions`)
- `POST /` - Créer compétition (+ upload affiche)
- `GET /` - Lister compétitions
- `GET /:id` - Détails compétition
- `PUT /:id` - Modifier compétition
- `DELETE /:id` - Supprimer compétition

### ✍️ Inscriptions (`/api/inscriptions`)
- `POST /` - S'inscrire à compétition
- `GET /` - Lister inscriptions
- `GET /stats` - Stats d'inscription
- `GET /competition/:id/participants` - Participants confirmés
- `PATCH /:id/cancel` - Annuler inscription

### 🎲 Poules (`/api/poules`)
- `POST /generate` - Générer poules
- `POST /tableau-final` - Générer tableau final
- `DELETE /delete` - Supprimer poules
- `GET /competition/:id` - Poules de compétition
- `GET /:id` - Détails poule
- `GET /:id/classement` - Classement poule

### ⚽ Matchs (`/api/matchs`)
- `POST /` - Créer match
- `GET /` - Lister matchs
- `GET /:id` - Détails match
- `PUT /:id` - Modifier match
- `PATCH /:id/score` - Mettre à jour scores
- `PATCH /:id/statut` - Mettre à jour statut
- `DELETE /:id` - Supprimer match

### 🥇 Résultats (`/api/resultats`)
- `POST /` - Enregistrer résultats (+ photos)
- `GET /` - Lister résultats
- `GET /:id` - Détails résultat
- `PUT /:id` - Modifier résultat

### 📊 Classements (`/api/classements`)
- `GET /` - Classement global
- `POST /personnalise` - Classement custom
- `GET /joueur/:id/stats` - Stats joueur

### 📧 Emails (`/api/emails`)
- `POST /send` - Envoyer email
- `POST /send-bulk` - Envoyer en masse
- `POST /send-template` - Email avec template
- `POST /notify-competition` - Notifications compétition
- `GET /verify` - Vérifier config

---

## Rôles & Autorisations

| Rôle | Permissions |
|------|-----------|
| **admin** | Accès complet |
| **club** | Gestion de son club, ses compétitions |
| **joueur** | Gestion profil, inscription compétitions |
| **public** | Lecture seule |

---

## Changements Récents

### 1. API Matchs Améliorée
✅ Créer matchs manuellement
✅ Mise à jour scores (endpoint dédié)
✅ Mise à jour statuts (endpoint dédié)
✅ Suppression matchs (sauf terminés)
✅ Vainqueur automatique
✅ Timestamps automatiques

### 2. Messages d'Authentification Améliorés
✅ Distintion email inexistant vs mot de passe incorrect
✅ Messages en français clairs et explicites
✅ Meilleure expérience utilisateur

### 3. Documentation Complète
✅ API_COMPLETE.md - 500+ lignes
✅ Tous les endpoints documentés
✅ Exemples de requêtes/réponses
✅ Codes d'erreur explicités
✅ Règles métier détaillées

---

## Exemples Courants

### 1. Connexion
```bash
curl -X POST http://localhost:3001/api/auth/joueur/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jean@example.com",
    "password": "motdepasse123"
  }'
```

**Réponse (200) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "joueur": {
      "id": "507f1f77bcf86cd799439011",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean@example.com",
      "role": "joueur"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Créer une compétition
```bash
curl -X POST http://localhost:3001/api/competitions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nomEvenement": "Championnat Régional 2026",
    "ville": "Rennes",
    "date": "2026-06-15",
    "nombrePlaces": 128
  }'
```

### 3. Créer un match
```bash
curl -X POST http://localhost:3001/api/matchs \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "competition": "507f1f77bcf86cd799439013",
    "joueur1": "507f1f77bcf86cd799439012",
    "joueur2": "507f1f77bcf86cd799439016",
    "phase": "poules"
  }'
```

### 4. Mettre à jour scores
```bash
curl -X PATCH http://localhost:3001/api/matchs/507f1f77bcf86cd799439030/score \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 13,
    "score2": 8
  }'
```

### 5. Mettre à jour statut
```bash
curl -X PATCH http://localhost:3001/api/matchs/507f1f77bcf86cd799439030/statut \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "statut": "terminé"
  }'
```

### 6. Lister matchs avec filtres
```bash
curl "http://localhost:3001/api/matchs?competition=507f1f77bcf86cd799439013&statut=à venir&page=1&limit=20" \
  -H "Authorization: Bearer <token>"
```

### 7. Enregistrer résultats
```bash
curl -X POST http://localhost:3001/api/resultats \
  -H "Authorization: Bearer <token>" \
  -F "competition=507f1f77bcf86cd799439013" \
  -F "categorie=individuHomme" \
  -F "vainqueur=507f1f77bcf86cd799439012" \
  -F "deuxieme=507f1f77bcf86cd799439016" \
  -F "photosVainqueurs=@/path/to/photo1.jpg" \
  -F "photosVainqueurs=@/path/to/photo2.jpg"
```

### 8. Récupérer classement
```bash
curl "http://localhost:3001/api/classements?categorie=homme&page=1&limit=20"
```

### 9. Statistiques joueur
```bash
curl "http://localhost:3001/api/classements/joueur/507f1f77bcf86cd799439012/stats"
```

### 10. Envoyer email
```bash
curl -X POST http://localhost:3001/api/emails/send \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "joueur@example.com",
    "subject": "Confirmation inscription",
    "html": "<h1>Bienvenue!</h1><p>Vous êtes inscrit.</p>"
  }'
```

---

## Erreurs Courantes

### 401 - Non Authentifié
- Token manquant ou invalide
- Solutions :
  - Vérifier header `Authorization: Bearer <token>`
  - Reconnecter pour obtenir nouveau token

### 403 - Non Autorisé
- Rôle insuffisant ou propriétaire différent
- Solutions :
  - Club ne peut gérer que ses propres données
  - Vérifier le rôle de l'utilisateur

### 400 - Validation
- Champs manquants ou invalides
- Solutions :
  - Consulter messages d'erreur détaillés
  - Vérifier format des données

### 404 - Ressource Non Trouvée
- Ressource n'existe pas ou a été supprimée
- Solutions :
  - Vérifier l'ID de la ressource
  - Chercher la ressource avant

### 500 - Erreur Serveur
- Erreur dans le serveur
- Solutions :
  - Vérifier logs serveur
  - Relancer le serveur si nécessaire

---

## Règles Métier Clés

### Joueurs
- Max 3 clubs par joueur
- Soft delete (active: false)

### Inscriptions (PÉCO)
- Max 1 inscription par compétition par joueur
- Listes d'attente automatiques
- Promotion automatique si désistement

### Matchs
- Vainqueur calculé automatiquement
- Timestamps automatiques
- Impossible de supprimer si terminé

### Classements
- 2 points par victoire en poule
- Top 9 pour qualification
- Tri : Points, Différentiel, Points pour

---

## Fichiers Clés du Projet

```
src/
├── controllers/
│   ├── authController.js
│   ├── matchController.js (MODIFIÉ)
│   ├── clubController.js
│   ├── joueurController.js
│   ├── competitionController.js
│   ├── inscriptionController.js
│   ├── pouleController.js
│   ├── resultatController.js
│   └── classementController.js
├── routes/
│   ├── authRoutes.js
│   ├── matchRoutes.js (MODIFIÉ)
│   └── ...
├── middleware/
│   ├── auth.js (JWT + Roles)
│   └── errorHandler.js
├── models/
│   ├── Joueur.js
│   ├── Club.js
│   ├── Competition.js
│   ├── Match.js
│   ├── Inscription.js
│   ├── Poule.js
│   ├── Resultat.js
│   └── Admin.js
└── app.js (Montage des routes)
```

---

## Variables d'Environnement

```env
# .env
MONGO_URI=mongodb://...
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:3000
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
NODEMAILER_FROM=noreply@davidjeux.fr
PORT=3001
NODE_ENV=development
```

---

## Démarrage

```bash
# Développement
npm run dev

# Production
npm start

# Créer admin
npm run create-admin
```

---

## Pagination Standard

Tous les endpoints supportent :
```
?page=1&limit=20
```

Response :
```json
{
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

## Rate Limiting

- **Limite** : 100 requêtes
- **Fenêtre** : 10 minutes
- **Par** : Adresse IP

---

## Sécurité

✅ JWT authentification
✅ Bcrypt hachage (salt)
✅ Rate limiting
✅ CORS actif
✅ Helmet headers
✅ Soft deletes
✅ RLS mentionné dans bdd

---

## Support & Dépannage

Pour les questions détaillées, consulter :
1. **API_COMPLETE.md** - Documentation exhaustive
2. **CRUD_MATCHS_API.md** - Guide spécialisé Matchs
3. **AUTH_MESSAGES.md** - Messages d'erreur Auth
4. Logs d'erreur du serveur

---

**Dernière mise à jour :** 2026-03-19
**Version API :** 1.0.0
**Status :** ✅ Production Ready
