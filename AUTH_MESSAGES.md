# Authentification - Messages d'erreur améliorés

## Vue d'ensemble

Les endpoints d'authentification retournent maintenant des messages d'erreur spécifiques pour distinguer :
- Email inexistant
- Mot de passe incorrect

## Endpoints concernés

### 1. Connexion Joueur

**POST** `/api/auth/joueur/login`

**Cas 1: Email inexistant**
```bash
# Request
POST /api/auth/joueur/login
{
  "email": "inexistant@example.com",
  "password": "motdepasse123"
}

# Response - 401
{
  "success": false,
  "message": "Aucun compte ne correspond à cet email"
}
```

**Cas 2: Mot de passe incorrect**
```bash
# Request
POST /api/auth/joueur/login
{
  "email": "jean.dupont@example.com",
  "password": "mauvais_mot_de_passe"
}

# Response - 401
{
  "success": false,
  "message": "Mot de passe incorrect"
}
```

**Cas 3: Connexion réussie**
```bash
# Request
POST /api/auth/joueur/login
{
  "email": "jean.dupont@example.com",
  "password": "password123"
}

# Response - 200
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "joueur": {
      "id": "joueur_id",
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "jean.dupont@example.com",
      "role": "joueur"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Connexion Club

**POST** `/api/auth/club/login`

**Cas 1: Email inexistant**
```bash
# Request
POST /api/auth/club/login
{
  "email": "club.inexistant@example.com",
  "password": "motdepasse123"
}

# Response - 401
{
  "success": false,
  "message": "Aucun compte ne correspond à cet email"
}
```

**Cas 2: Mot de passe incorrect**
```bash
# Request
POST /api/auth/club/login
{
  "email": "club@example.com",
  "password": "mauvais_mot_de_passe"
}

# Response - 401
{
  "success": false,
  "message": "Mot de passe incorrect"
}
```

**Cas 3: Connexion réussie**
```bash
# Request
POST /api/auth/club/login
{
  "email": "club@example.com",
  "password": "password123"
}

# Response - 200
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "club": {
      "id": "club_id",
      "nom": "Club de Palets de Nantes",
      "email": "club@example.com",
      "role": "club"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Connexion Admin

**POST** `/api/auth/admin/login`

**Cas 1: Email inexistant**
```bash
# Request
POST /api/auth/admin/login
{
  "email": "admin.inexistant@example.com",
  "password": "motdepasse123"
}

# Response - 401
{
  "success": false,
  "message": "Aucun compte ne correspond à cet email"
}
```

**Cas 2: Mot de passe incorrect**
```bash
# Request
POST /api/auth/admin/login
{
  "email": "admin@davidjeux.com",
  "password": "mauvais_mot_de_passe"
}

# Response - 401
{
  "success": false,
  "message": "Mot de passe incorrect"
}
```

**Cas 3: Connexion réussie**
```bash
# Request
POST /api/auth/admin/login
{
  "email": "admin@davidjeux.com",
  "password": "admin123"
}

# Response - 200
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "admin": {
      "id": "admin_id",
      "nom": "Administrateur",
      "email": "admin@davidjeux.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## Autres erreurs

### Champs manquants

```bash
# Request
POST /api/auth/joueur/login
{
  "email": "jean.dupont@example.com"
}

# Response - 400
{
  "success": false,
  "message": "Email et mot de passe requis"
}
```

### Email invalide (validation)

```bash
# Request
POST /api/auth/joueur/login
{
  "email": "email_invalide",
  "password": "password123"
}

# Response - 400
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

## Avantages

### Pour l'utilisateur
1. **Messages clairs** : Sait exactement pourquoi la connexion a échoué
2. **Feedback immédiat** : Peut corriger l'erreur rapidement
3. **Meilleure UX** : Pas de message générique "Identifiants invalides"

### Pour le développeur
1. **Debugging facilité** : Messages d'erreur explicites
2. **Intégration frontend** : Peut afficher des messages contextuels
3. **Support utilisateur** : Plus facile de diagnostiquer les problèmes

## Sécurité

Bien que les messages soient différenciés, cela reste sécurisé car :
1. **Taux de limitation** : 100 requêtes / 10 minutes par IP
2. **Hashage bcrypt** : Mots de passe sécurisés avec salt
3. **Tokens JWT** : Authentification sécurisée
4. **HTTPS recommandé** : En production

## Exemples d'intégration frontend

### React/Vue/Angular

```javascript
async function login(email, password) {
  try {
    const response = await fetch('/api/auth/joueur/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.message === 'Aucun compte ne correspond à cet email') {
        showError('Email non trouvé. Veuillez vérifier votre adresse email.');
      } else if (data.message === 'Mot de passe incorrect') {
        showError('Mot de passe incorrect. Veuillez réessayer.');
      } else {
        showError(data.message);
      }
      return;
    }

    // Connexion réussie
    localStorage.setItem('token', data.data.token);
    redirectToDashboard();
  } catch (error) {
    showError('Erreur de connexion. Veuillez réessayer.');
  }
}
```

## Comparaison avant/après

### Avant (messages génériques)

```json
// Email inexistant
{
  "success": false,
  "message": "Identifiants invalides"
}

// Mot de passe incorrect
{
  "success": false,
  "message": "Identifiants invalides"
}
```

L'utilisateur ne sait pas quelle est l'erreur exacte.

### Après (messages spécifiques)

```json
// Email inexistant
{
  "success": false,
  "message": "Aucun compte ne correspond à cet email"
}

// Mot de passe incorrect
{
  "success": false,
  "message": "Mot de passe incorrect"
}
```

L'utilisateur sait exactement comment corriger l'erreur.

## Notes importantes

1. **Cohérence** : Tous les endpoints d'authentification utilisent les mêmes messages
2. **Status codes** : 401 pour les erreurs d'authentification, 400 pour les erreurs de validation
3. **Langue** : Messages en français pour correspondre au reste de l'API
4. **Future amélioration** : Possibilité d'ajouter un système de tentatives limitées par compte
