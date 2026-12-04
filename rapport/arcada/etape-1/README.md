# Arcada — Étape 1 : nouvelle scène et catalogue réel

04/12/2026. Branche `arcada-etape-1` du dépôt du site. **Rien n'est poussé, rien n'est en ligne.**
Toutes les captures sont en 1440×900, prises sur le serveur local (`npm run dev`) avec les
données réelles de la tour en production. Les mesures brutes sont dans `mesures.txt`.

## Ce qui a été fait

| Demande | Fait | Preuve |
|---|---|---|
| Scène de la maquette arcada | Reprise telle quelle : quatre voisins à places fixes, flous à 50 % ; au survol, ils deviennent nets, avec un halo de leur teinte et un petit saut ; produit posé sur une ombre au sol ; entrée par rotation autour du pied. Positions identiques au zip au pixel près (mangue : 317×196 en (276, 444) contre 318×196 dans le zip ; voisins 115×108 aux mêmes places). | `b2b-fiche-*.png`, `b2c-fiche-*.png`, `mesures.txt` |
| Sans la touche D | Mode débogage supprimé (cadres rouges, mesures). | code |
| Avec les aperçus du baobab | Le sachet et le pot s'affichent dans la scène ; le zip montrait le baobab nu. | `b2c-fiche-baobab.png`, `b2c-fiche-baobab-pot.png` |
| Fenêtre « Faire un programme » | Couleurs du zip remplacées par les jetons du site quand ils sont identiques (même rendu) ; fenêtre maintenant **centrée sur fond assombri** (voir « Corrigé en passant ») ; le champ « Précisions » retrouve ses 4 lignes. | `b2b-programme.png` |
| Particuliers : produits emballés seulement | La pomme (produit frais, toujours en euros) n'apparaît plus. SN : Baobab à 2 500 F CFA seul. FR : Ananas séché, Baobab, Bissap, en euros. | `b2c-accueil-defaut.png`, `b2c-accueil-FR.png` |
| Fiche ouverte sur l'emballage par défaut | Le site range lui-même l'emballage `isDefault` en premier, car le tri de la tour est cassé (étape 0, § 3.2). Aujourd'hui aucun emballage n'est marqué par défaut : c'est donc le premier publié qui s'ouvre. | code (`lib/catalog.ts`) |
| Pays par défaut SN | Une première visite depuis un navigateur français demande `pays=SN`. | `mesures.txt`, ligne 1 |
| Sélecteur de pays visible | Dans la barre du haut : code du pays et devise (« SN F CFA », « FR € », « US $ »). Liste avec recherche, mémorisée, et survit au rechargement. Avec un compte, c'est le pays du compte qui change. | `selecteur-pays-ouvert.png`, `selecteur-pays-recherche.png` |
| Particuliers et Pros séparés | Un panier et une liste de favoris **par espace**. Testé : panier particulier, passage côté pro, retour côté particulier → panier intact. L'ancien format (un seul panier) est repris sans perte. | `b2c-panier-apres-pro.png`, `mesures.txt` lignes 4, 6, 7 |
| Variable `VITE_CONTROL_TOWER_URL` | Lue en priorité ; l'ancien nom `VITE_TOWER_URL` reste accepté. | code |

## Corrigé en passant

- **Fenêtre « Faire un programme » mal placée.**
  - Ce qu'on voyait : elle s'affichait collée à droite de la fiche, sans fond assombri, et coupée en bas. Ta capture `uploads/…vhstqpwdk.png` dans le zip montre le même défaut.
  - La cause : la fenêtre était rendue à l'intérieur de blocs animés (avec `transform`), donc son `position: fixed` se calait sur la carte au lieu de l'écran.
  - La correction : elle est maintenant rendue directement dans la page (portail vers `<body>`).
- **Contour vert en double** sur le champ de recherche du sélecteur de pays : retiré.

## Relecture de code (agent de revue), puis corrections

- **Catalogue d'un autre pays après un changement de pays** (grave).
  - Le problème : l'ancien catalogue restait affiché, et commandable, jusqu'à la réponse de la tour, ou indéfiniment si la tour ne répondait pas. Le défaut existait avant, mais le sélecteur de pays le rendait facile à déclencher.
  - La correction : le site n'utilise que le catalogue calculé pour l'espace et le pays affichés.
  - Testé en coupant la réponse de la tour pour la France : plus aucun prix en F CFA à l'écran.
  - Revers : tant que la tour ne répond pas, la fiche reste vide, au lieu de montrer de vieux prix.
- **localStorage abîmé.** Un panier ou des favoris illisibles donnent maintenant une liste vide ; le compte et les commandes sont conservés. Testé avec trois cas abîmés.
- **Sélecteur de pays au clavier.**
  - Rôles ARIA invalides remplacés par une liste de boutons.
  - Le focus revient sur le bouton du pays après un choix ou après Échap.
  - La liste se ferme quand le focus en sort (Tab).
- **Photo impossible à mesurer.** Elle s'affiche entière, au lieu de rester invisible. Un échec passager n'est plus gardé en mémoire.
- **Compteur « Mes favoris » du profil.** Il ne compte que les favoris de l'espace affiché.

## Contrôles

- `tsc -b` : aucune erreur. `npm run build` : OK.
- ESLint : 24 erreurs, exactement le même nombre que sur `main`. Aucune ajoutée ; les nouveaux fichiers sont propres.
- Console : aucune erreur sur tout le parcours.
- **Aucun envoi vers la tour pendant les tests.** Il n'y a eu aucun `POST`. Le compte utilisé pour ouvrir la fenêtre programme est un compte TEST, rangé seulement dans le navigateur de test ; la fenêtre a été ouverte, pas envoyée.

## Ce qui ne va pas encore (à trancher par Baba)

1. **Catalogue vide au Maroc et aux États-Unis.** Une fois la pomme retirée, la tour ne propose aucun produit emballé avec un prix en dollars. Il n'y a donc rien d'honnête à montrer : le site l'écrit franchement (« Aucun produit n'est encore proposé pour ce pays (États-Unis). Choisissez un autre pays en haut à droite. »).
   - Le cahier dit « jamais de catalogue vide ». Les deux vraies solutions sont de ton côté :
     - saisir des prix en dollars dans la tour ;
     - ou décider d'une règle, par exemple montrer le catalogue d'un autre pays.
   - Je n'ai rien inventé.
2. **Produit plus petit qu'avant.** C'est le choix de la maquette : la surface du produit est calculée sur la taille de la scène, pas de l'écran. Le baobab en sachet fait environ 300 px de haut, contre 520 px sur l'ancienne fiche.
3. **Logo TROPICAURA absent de la fiche**, comme dans le zip. Tu n'as pas tranché ; j'ai suivi la maquette.
4. **Prix tronqué dans la carte produit de l'accueil.** « 2 500 F C… » au Sénégal (`b2c-accueil-defaut.png`). Le défaut existait déjà avant, dans la carte. Je ne l'ai pas corrigé : ce n'est pas dans l'étape 1.
5. **Le mode (avion / bateau) n'existe pas dans un programme.** Le cahier le demande à l'étape 2, mais la tour ne le range pas (`programmeOf` met `mode: null`). Il faudra modifier la tour, à te proposer d'abord.

## En ligne

- **Mise en ligne** le 04/12/2026 avec l'OK de Baba : `main` = `3e44d6c`, puis `cbd5184`.
- **Série complète rejouée sur https://tropicaura-site.vercel.app** : voir `en-ligne/` et `en-ligne/mesures.txt`. Mêmes mesures qu'en local, aucune erreur dans la console, aucun envoi vers la tour.
- **Trouvé en ligne et corrigé (`cbd5184`).**
  - Ce qu'on voyait : juste après un changement de pays, l'accueil annonçait « 0 produit · Ce rayon est vide » le temps que la tour réponde.
  - Ce qu'on voit maintenant : « Chargement du catalogue… ».
  - Testé en ligne en retenant la requête de la tour : on lit « Chargement du catalogue… » pendant l'attente, puis les 3 produits.
