# Système PÉCO - Règle d'inscription

## Vue d'ensemble

La règle PÉCO (Pour Eviter les Cumuls) garantit qu'un joueur ne peut être inscrit qu'une seule fois par compétition, peu importe les catégories. Un joueur ne peut donc pas :
- S'inscrire en simple et en doublette dans la même compétition
- S'inscrire deux fois dans la même catégorie
- S'inscrire dans plusieurs catégories

## Implémentation

### Vérification PÉCO

La vérification est effectuée à chaque création d'inscription via la méthode `checkPECORule()` :

```javascript
const pecoExists = await InscriptionManager.checkPECORule(
  joueurId,
  competitionId
);

if (pecoExists) {
  // Inscription existante trouvée - rejet
}
```

La vérification ignore les inscriptions annulées.

### Gestion des quotas

Chaque catégorie peut avoir un quota maximal :
- Si le quota est atteint, le nouvel inscrit est placé en liste d'attente
- Les positions dans la file d'attente sont automatiquement calculées et mises à jour
- Les positions sont basées sur l'ordre d'arrivée (FIFO - First In First Out)

### Inscriptions confirmées vs En attente

#### Inscriptions confirmées
- Joueur dans la compétition active
- Inclus dans la génération des poules
- Compte dans le quota utilisé
- Statut : `confirmée`

#### Inscriptions en attente
- Joueur en liste d'attente
- Attend une place qui se libère
- N'a pas de position dans les poules
- Peut être promu automatiquement
- Statut : `en attente`
- Position : `positionListeAttente` (1, 2, 3, ...)

## Cycle de vie d'une inscription

### Scénario 1: Inscription sans liste d'attente

```
1. Joueur s'inscrit
2. Vérification PÉCO ✓ (aucune inscription existante)
3. Vérification quota (places disponibles)
4. Inscription créée: statut = "confirmée"
5. Compteurs mis à jour:
   - categories.inscrits += 1
   - categories.listeAttente inchangé
```

### Scénario 2: Inscription avec liste d'attente

```
1. Joueur s'inscrit
2. Vérification PÉCO ✓ (aucune inscription existante)
3. Vérification quota (QUOTA ATTEINT)
4. Inscription créée: statut = "en attente"
5. Position calculée: positionListeAttente = N + 1
6. Compteurs mis à jour:
   - categories.inscrits inchangé
   - categories.listeAttente += 1
```

### Scénario 3: Annulation d'une inscription confirmée

```
1. Joueur annule inscription confirmée
2. Inscription marquée: statut = "annulée"
3. Compteurs mis à jour:
   - categories.inscrits -= 1
4. Vérification: liste d'attente non vide?
   ├─ OUI:
   │  ├─ Premier de la liste promu: statut = "confirmée"
   │  ├─ Compteurs:
   │  │  ├─ categories.inscrits += 1
   │  │  ├─ categories.listeAttente -= 1
   │  └─ Positions réajustées (décalage de -1)
   └─ NON:
      └─ Aucune action supplémentaire
```

### Scénario 4: Annulation d'une inscription en attente

```
1. Joueur annule inscription en attente
2. Inscription marquée: statut = "annulée"
3. Compteurs mis à jour:
   - categories.listeAttente -= 1
4. Positions réajustées:
   - Tous les inscrits avec position > annulée.position -= 1
```

## Endpoints API

### Créer une inscription

```
POST /api/inscriptions
Content-Type: application/json
Authorization: Bearer <token>

{
  "competitionId": "66a7b1c2d3e4f5g6h7i8j9k0",
  "categorieInscrite": "individuHomme",
  "partenaire": "null" (optionnel pour doublette)
}
```

**Réponses:**
- `201 Created`: Inscription confirmée ou en attente
  ```json
  {
    "success": true,
    "message": "Inscription confirmée avec succès",
    "data": { /* inscription */ }
  }
  ```

- `400 Bad Request`: Règle PÉCO violée
  ```json
  {
    "success": false,
    "message": "Vous êtes déjà inscrit à cette compétition (Règle PÉCO: 1 inscription par joueur maximum)"
  }
  ```

- `400 Bad Request`: Quota atteint
  ```json
  {
    "success": true,
    "message": "Quota atteint. Vous êtes en liste d'attente (position 3)",
    "data": { /* inscription avec positionListeAttente: 3 */ }
  }
  ```

### Annuler une inscription

```
PATCH /api/inscriptions/:inscriptionId/cancel
Authorization: Bearer <token>
```

**Réponse:**
```json
{
  "success": true,
  "message": "Inscription annulée avec succès",
  "data": { /* inscription avec statut: "annulée" */ }
}
```

### Consulter les statistiques

```
GET /api/inscriptions/stats?competitionId=66a7b1c2d3e4f5g6h7i8j9k0&categorie=individuHomme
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
    }
  }
}
```

## Synchronisation des données

Les compteurs `inscrits` et `listeAttente` dans `competition.categories[cat]` sont recalculés automatiquement lors de chaque opération :

```javascript
await InscriptionManager.updateCategoryStats(competitionId, categorie);
```

Cela effectue un recomptage exact basé sur la base de données :
- Comptage des inscriptions avec `statut: 'confirmée'`
- Comptage des inscriptions avec `statut: 'en attente'`

## Gestion des partenaires (doublette)

Pour les doublettes, chaque joueur est géré indépendamment :
- Le joueur principal s'inscrit avec `partenaire: partenaire_id`
- Le partenaire peut avoir sa propre inscription (s'il n'a pas déjà une inscription à cette compétition)
- La règle PÉCO s'applique à chaque joueur individuellement

## Validation

Les règles suivantes sont appliquées :

1. **Authentification requise** - Seul un joueur authentifié peut s'inscrire
2. **PÉCO stricte** - Une seule inscription active par joueur/compétition
3. **Catégorie active** - La catégorie doit être active pour la compétition
4. **Partenaire pour doublette** - Une doublette nécessite un partenaire
5. **Positions uniques** - Les positions en liste d'attente sont sequentielles et uniques

## Exemple complet

### Configuration initiale
```javascript
// Compétition avec quotas
{
  categories: {
    individuHomme: {
      active: true,
      quota: 12,
      inscrits: 0,
      listeAttente: 0
    }
  }
}
```

### Inscriptions successives
```
1. Joueur1 s'inscrit → confirmée, inscrits: 1
2. Joueur2 s'inscrit → confirmée, inscrits: 2
...
12. Joueur12 s'inscrit → confirmée, inscrits: 12 [QUOTA ATTEINT]
13. Joueur13 s'inscrit → en attente (pos 1), listeAttente: 1
14. Joueur14 s'inscrit → en attente (pos 2), listeAttente: 2
15. Joueur15 s'inscrit → en attente (pos 3), listeAttente: 3

Joueur5 annule → confirmée → annulée
  → Joueur13 promu: en attente → confirmée (pos 1 supprimée)
  → inscrits: 12, listeAttente: 2
  → Joueur14: pos 2 → pos 1
  → Joueur15: pos 3 → pos 2
```

## Sécurité

- Authentification JWT requise
- Autorisation basée sur les rôles
- Indexes MongoDB optimisés pour les requêtes courantes
- Transactions implicites pour la cohérence des données
