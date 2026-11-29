# Étape 6 — Barre du haut et autres pages ordinateur (29/11/2026)

Vérifié en ligne en 1440×900. Les données TEST ont été injectées dans le navigateur de test seulement : aucune commande ni aucun compte n'a été envoyé à la tour.

| Contrôle | Résultat mesuré |
|---|---|
| À côté du logo | « Particuliers » (en vert) ou « Grossistes et importateurs » (en or) ; plus jamais « MARCHÉ ». |
| Icônes | Infobulle au survol et au focus clavier (`b2c-infobulle.png`), aria-label (« Panier, 2 »…), trait sous la page ouverte. |
| Pros | Pas de panier : Favoris, Mes demandes, Profil. L'adresse /panier renvoie vers /commandes. |
| Conteneur | 1280 px, marges de 48 px : le logo et le titre de la page sont alignés à x = 128 px sur toutes les pages. |
| Titre | Fraunces 44 px sur Favoris, Panier, Commander, Commandes, Confirmation, Profil et Inscription. |
| Texte | Texte courant ≥ 16 px. Légendes, pastilles et puces à 14-15 px. Plus rien sous 12 px. |
| Favoris | Sélecteur « Mes favoris \| Découvrir ». Découvrir lit les vidéos et les photos de la tour ; il n'y en a aucune aujourd'hui, d'où le message « Rien de neuf pour l'instant », comme dans l'app. |
| Inscription | 4 étapes comme dans l'app : Vous êtes → Vos informations → Choix de connexion → Recommandation. Les erreurs s'affichent sous chaque champ et le premier champ en erreur est mis en vue. |
| Panier | Liste, plus un récapitulatif collant de 380 px. |
| Commandes | Liste à gauche, suivi à droite avec les étapes datées. Les statuts sont lus sur la tour (`GET /api/orders?compte=…`) et rafraîchis toutes les 60 s. |

## Textes faux ou trompeurs corrigés au passage

| Avant | Après |
|---|---|
| Boutons « Mode test : étape suivante » sur les commandes et les demandes | Supprimés. |
| « Démonstration… aucune équipe n'a reçu cette commande (TEAM_ENDPOINT non connecté) » | Remplacé par l'état réel de l'envoi : reçue, en cours ou échec. |
| Panneau « Tour de contrôle — rien n'est connecté » dans le profil | Supprimé. |
| Bouton « Payer et confirmer », alors que rien n'est prélevé | « Envoyer ma commande ». |
| « Se connecter », alors que le site ne propose que la création de compte | « Créer mon compte ». |
| « Produit introuvable » affiché pendant le chargement du catalogue | Attente silencieuse. |

## Captures

- Accueil : `b2c-accueil`, `b2b-accueil`, `b2c-infobulle`.
- Pages du particulier : `b2c-favoris`, `b2c-decouvrir`, `b2c-panier`, `b2c-commander`, `b2c-commandes`, `b2c-confirmation`, `b2c-profil`.
- Pro : `b2b-demandes`.
- Inscription : `inscription-1` à `inscription-4`, et `inscription-2-erreurs`.
