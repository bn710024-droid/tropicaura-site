# Arcada — rapport complet (04/12/2026)

Site : https://tropicaura-site.vercel.app (`main` = `4905993`). Les étapes 0 à 4 du cahier sont
faites, en ligne et vérifiées sur le site en ligne. L'étape 5 (langues, SEO) n'est **pas
commencée** : le cahier exige ton accord explicite.

## Mises en ligne de la journée

| Commit | Contenu |
|---|---|
| `aa26644` | Traçage designarena retiré (pages vues, enregistrement rrweb, sélecteur d'éléments). Il était en ligne depuis le 28/11. |
| `3e44d6c`, `cbd5184` | Étape 1 : scène arcada ; Particuliers limités aux produits emballés ; SN par défaut et sélecteur de pays ; paniers et favoris séparés par espace. |
| `266266f` | Étape 2 : panier envoyé à la tour ; demandes pros chiffrées ; mode des programmes ; correction de la page de confirmation de commande. |
| `f64ecd1` | Étape 3 : toucher et transitions repris de l'app. |
| `4905993` | Étape 4 : redirection téléphone vers la fiche de l'app. |

## Preuves (détail dans chaque dossier `etape-N/`)

| Étape | Vérifié | Résultat |
|---|---|---|
| 0 | Lecture : sources de chaque donnée, éléments en dur | `etape-0.md` |
| 1 | Captures 1440×900, mesures de la scène, en local puis en ligne | identique au zip au pixel près |
| 2 | Bout en bout contre la **tour locale** (jamais la tour en ligne) | 17/17 |
| 3 | Animations mesurées image par image, en local et en ligne | 13/13 |
| 4 | Adresses directes et redirections, en local et en ligne | 16/16 |

## Bugs trouvés et corrigés

1. **Traçage d'un service tiers** sur toutes les pages du site en ligne. Tout ce qui était tapé dans un formulaire était récupérable par n'importe quelle page qui intègre le site dans un cadre.
2. **La commande pouvait ne pas aboutir à l'écran.** Le client était renvoyé sur son panier sans confirmation, ou la page se bloquait, alors que la commande partait bien.
3. **Catalogue d'un autre pays** encore commandable juste après un changement de pays.
4. **Demandes pros envoyées sans prix** : la tour les rangeait en « non chiffrées ».
5. **Paniers du site jamais envoyés** à la tour.
6. **Fenêtre « Faire un programme »** collée à droite, sans fond assombri, et coupée en bas.
7. **Panier commun** aux Particuliers et aux Pros : « Ajouter à ma demande » vidait le panier particulier.
8. **Particuliers : pomme vendue en euros** dans tous les pays (SN, MA, US).
9. **Cartes produit sans animation d'entrée** au premier affichage.

## Ce qui attend ta décision

1. **Mode de transport des programmes.** La tour ne le range pas. Proposition dans `etape-2/proposition-tour-mode.md`, à appliquer dans la tour puis redéployer à la main. En attendant, le site écrit le mode en tête des « Précisions ».
2. **Emballage par défaut ignoré par la tour.** Elle cherche `is_default` au lieu de `isDefault`. Correction d'une ligne, à appliquer dans la tour. Le site contourne déjà le problème.
3. **Maroc et États-Unis : catalogue Particuliers vide.** La tour n'a aucun prix en dollars pour les produits emballés. Il faut saisir ces prix, ou choisir une règle de secours.
4. **Fiche dans l'app depuis le téléphone.** L'app a besoin d'une configuration de liens (`etape-4/README.md`). Aujourd'hui, elle ouvre son accueil.
5. **Marqueur TEST dans la tour.** Sans lui, aucun test ne peut viser la tour en ligne : les envois de l'étape 2 n'ont été prouvés que sur la tour locale.
6. **Étape 5** (langues FR/EN/NL/AR et SEO) : pas commencée.
7. **Logo TROPICAURA absent de la fiche**, comme dans le zip.

## Fichiers modifiés hors du site, non commités

- **`tour/scripts/local/db.mjs`.** Ajout de `.like()` à la base simulée de la tour locale. Sans lui, toute mise à jour de panier ou de statut échoue en local. C'est un outil de test, jamais déployé. À garder ou à jeter.
- **`C:\Users\HP\.claude\.claude\launch.json`.** Configurations ajoutées : `arcada-preview`, `site-tour-locale`, `site-build`.
- **Données TEST de la tour locale** (`tour/.local-db/`, ignoré par Git). `python verif/seed_tour_locale.py delete` les retire.

## Scripts (dossier `verif/`)

| Script | Rôle |
|---|---|
| `etape1.py`, `etape1b.py` | Scène, pays, paniers |
| `review.py` | Changement de pays, localStorage abîmé |
| `etape2.py` | Envois vers la tour, **tour locale seulement** (refuse toute autre adresse) |
| `seed_tour_locale.py` | Création et suppression des produits TEST de la tour locale |
| `etape3.py` | Mesure des animations |
| `etape4.py` | Adresses directes et redirections |
