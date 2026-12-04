# Arcada — Étape 2 : les actions du site arrivent dans la tour

04/12/2026. Branche `arcada-etape-2` du dépôt du site. **Rien n'est poussé, rien n'est en ligne.**

## Comment c'est vérifié, sans toucher à tes vraies données

- **Tour locale.** `npm run local` dans `tour` lance le même code que la production (commit `650481f`), avec une base JSON sur le poste, sans Supabase.
- **Site branché dessus.** Une copie du site tourne avec `VITE_CONTROL_TOWER_URL=http://localhost:3000`.
- **Produits TEST** créés dans cette tour locale seulement (`verif/seed_tour_locale.py`, qui refuse toute autre adresse) :
  - une poudre en deux sachets, dont le sachet B coché « par défaut » ;
  - une mangue pro, avec des offres avion et bateau.
- **Comptes TEST** rangés seulement dans le navigateur de test.
- **Résultat : 17 contrôles sur 17 réussis**, dont « aucun envoi hors de la tour locale » et « aucune erreur dans la console ». Le détail est dans `verifications.txt`, le script dans `verif/etape2.py`.

## Ce que fait maintenant le site

| Action | Avant | Maintenant | Preuve |
|---|---|---|---|
| Panier (particulier avec compte) | Jamais envoyé : la tour ne voyait pas les paniers du site | Envoyé comme l'app (`type: 'panier'`, même format) : 3 s après chaque changement, quand l'onglet passe en arrière-plan, et renvoi toutes les 60 s après un échec. Chaque ligne porte ses dates d'ajout et de modification. Après la commande, la tour marque le panier « commandé » et le relie à la commande. | contrôles 3, 4 et 8 ; `tour-paniers.png` |
| Commande | Unité des emballages non transmise (`unitNoun: null`) | Même ligne que l'app : emballage, unité, nom d'unité, prix. Devise du pays. | contrôles 5 à 7 ; `tour-commandes.png` |
| Suivi | Jamais testé avec une vraie commande | L'équipe pointe le paiement dans la tour → la commande passe « Confirmée » → le site l'affiche dans « Mes commandes ». | contrôles 9 et 10 ; `b2c-suivi.png` |
| Demande pro (« Ajouter à ma demande ») | Envoyée **sans prix** : la tour la rangeait en « non chiffrée » | Prix de l'offre envoyé comme dans l'app : 500 kg avion EXW à 2 € = 1 000 €. Au bateau : prix au conteneur et équivalent en kilos. | contrôles 11 et 12 ; `tour-demandes-pros.png` |
| Programme | Pas de mode de transport | Calibres, emballage, quantité (100 conteneurs testés), fréquence, début, **mode de transport** (choix ajouté dans la fenêtre ; Bateau passe l'unité en conteneurs). | contrôles 13 à 15 ; `b2b-programme-rempli.png`, `tour-programmes.png` |
| Favoris | Locaux | Locaux, par espace, comme l'app : la tour n'a pas d'API de favoris. | contrôle 2 |
| Connexion obligatoire pour envoyer (Pros) | Déjà en place | Inchangé : sans compte, « Ajouter à ma demande » et « Faire un programme » mènent à la création de compte. Les prix restent visibles sans connexion. | étape 1 |

## Bug trouvé et corrigé : la commande pouvait ne pas aboutir à l'écran

- **Le problème.** Dans `Checkout.tsx`, la page de validation appelait `navigate('/panier')` **pendant son rendu** dès que le panier était vide. Or l'envoi de la commande vide le panier juste avant d'aller sur la confirmation. Les deux navigations se battaient : le client était renvoyé sur son panier vide sans voir sa confirmation, ou la page tournait en boucle (vu dans les tests : la page ne répondait plus).
- **La commande partait quand même**, d'où le risque qu'un client la renvoie.
- Ce défaut existe **sur le site en ligne aujourd'hui**.
- **La correction :** la redirection se fait dans un effet, et jamais juste après une commande. Le client arrive sur « Commande enregistrée » (`b2c-commande-envoyee.png`).

## Ce qui dépend de toi

1. **Mode de transport du programme.** La tour ne le range pas : `programmeOf` l'ignore. En attendant, le site le recopie en tête des « Précisions » (« Mode de transport : Bateau. »), pour que l'équipe le voie. La vraie correction est une modification de la tour : voir `proposition-tour-mode.md`. **Pas appliquée, j'attends ton OK.**
2. **Outil de test de la tour modifié (non commité).** La base simulée de la tour locale (`tour/scripts/local/db.mjs`) ne connaissait pas l'opération `.like()` de Supabase. Résultat : toute mise à jour protégée (panier modifié, statut d'une commande) échouait en local avec une erreur 500.
   - J'ai ajouté `.like()`. C'est un outil local, jamais déployé ; la production utilise le vrai Supabase.
   - Le fichier est modifié dans `tour` sans commit : à garder ou à jeter, c'est ton choix.
3. **Données de la tour locale.** Les produits, commandes et paniers TEST restent dans `tour/.local-db/`, ignoré par Git, jamais en ligne. `python seed_tour_locale.py delete` retire les produits ; supprimer `.local-db` remet tout à zéro.
4. **Pas testé contre la tour en ligne.** Tes règles l'interdisent sans marqueur TEST dans la tour. Le format est celui qu'accepte le code de production (même commit), mais je n'ai pas de preuve sur Supabase lui-même.

## Relecture de code (agent de revue), puis corrections

Rien de grave. Corrigé :

- **Changement pendant un envoi.** Un changement de panier fait pendant un envoi en cours attendait jusqu'à 60 s. Il part maintenant 3 s après.
- **Envoi à la fermeture.** L'envoi déclenché quand l'onglet se ferme pouvait être interrompu ; il utilise maintenant `keepalive`.
- **Unité du programme.** Passer de Bateau à Avion laissait l'unité en conteneurs ; elle revient en tonnes.
- **Texte du client.** La mention du mode ne coupe plus la fin du texte du client.

Laissé en l'état, et pourquoi :

- **Déconnexion avec un panier plein.** La tour garde le dernier panier du compte. Le site n'a plus le secret pour envoyer un panier vide. L'app fait pareil.
- **Dates du panier.** Elles sont communes aux deux espaces. Sans conséquence tant que seuls les particuliers envoient leur panier.

Les 17 contrôles ont été rejoués après ces corrections : 17 sur 17.

## Notes

- Le nom d'unité « sachets bs tests » dans les captures vient du libellé de test « Sachet B TEST » : c'est la tour qui en fait un pluriel. Avec un vrai libellé (« Sachet »), on lit « sachets ».
- Contrôles du code : `tsc` sans erreur, build OK, ESLint 24 erreurs comme sur `main` (aucune ajoutée).
