# Animations de la vidéo de référence — 05/12/2026

On reprend les mouvements de la vidéo, pas son apparence : couleurs, polices et photos restent celles de Tropicaura.

## Site ordinateur

**1. Changement de page en rideau** (`src/components/stage/Page.tsx`)

*En avant* (ouvrir une fiche, aller plus loin dans la barre du haut) :
- la nouvelle page arrive par la droite, par-dessus l'ancienne ;
- son bord gauche est arrondi et ombré ;
- l'ancienne page recule d'un tiers en s'assombrissant ;
- durée : 600 ms, très rapide au début, très lent à la fin.

*En arrière* (retour) : la page du dessus repart à droite et découvre la précédente, en 460 ms.

*Au pavé tactile, deux doigts* : la page suit les doigts. Au lâcher, le rideau reprend le geste là où les doigts l'ont laissé, sans revenir en arrière. Une image « remise à zéro » existait au premier essai : elle est corrigée et mesurée (0 image).

L'ancienne page reste figée à l'endroit exact où on la voyait.

**2. Le produit qui descend dans le panier** (`src/lib/flight.ts`)
- Au « + » ou à « Ajouter », une copie de la photo saute, puis tombe en courbe jusqu'au sac en rétrécissant (≈ 0,7 s).
- À l'arrivée, le sac rebondit et le compteur change. Le total défile (2 500 → 5 000 F CFA) au lieu de sauter.
- Tant que le produit vole, le panier garde l'ancien compte.
- Le « + » des cartes tourne d'un quart de tour à chaque clic.
- Le message « ajouté au panier » est retiré : le vol et le panier le disent déjà.

**3. La barre du panier en bas** (`src/components/stage/CartDock.tsx`)
- Elle apparaît dès qu'il y a un article : vert pour les particuliers (« Mon panier »), doré pour les pros (« Ma demande »).
- L'icône panier de la barre du haut est retirée, pour ne pas l'avoir en double.
- **Sur la fiche, en haut de page**, la barre du bas recouvrait les vignettes des produits voisins et « Faire un programme » (mesuré : `barre_bas.py`). Le panier se range donc dans la barre de la fiche, à côté du cœur : sac, compteur, total. Les produits volent vers lui. Dès qu'on descend dans la fiche, la barre du bas revient.

**4. Le rideau du panier** (`src/components/stage/Curtain.tsx`)
- C'est la barre elle-même qui devient le rideau : elle prend la couleur du rideau, puis monte et s'élargit jusqu'à l'écran (700 ms), coins du haut arrondis.
- La page derrière recule (0,94), s'arrondit et s'assombrit. Elle garde sa position de défilement.
- Le contenu arrive ensuite.
- Dans le même rideau, on enchaîne Panier → Commander → Confirmation, avec un glissement court d'une étape à l'autre.
- À la fermeture (×, Échap, clic sur la page derrière, retour du navigateur), le rideau redescend en 380 ms et se replie dans la barre, ou dans le panier de la fiche.
- L'adresse `/panier` ouverte directement montre le rideau au-dessus de l'accueil.

**5. L'espace commande**
- La confirmation commence par une frise horizontale aux **vraies** étapes de la tour : En validation · Confirmée · En préparation · Expédiée · Livrée.
- Chaque étape porte son heure. Le trait vert se remplit, les pastilles arrivent l'une après l'autre, l'étape en cours « respire ».
- Dans « Mes commandes », les étapes arrivent aussi en cascade.
- Pas de carte, pas de livreur, pas de minutes restantes : la tour ne connaît pas ces données.

**Fluidité** : mesurée dans un vrai navigateur sur ce poste.
- La photo de la fiche était décodée et mesurée sur le fil principal, ce qui bloquait la page 0,58 s pile pendant l'arrivée du rideau.
- Elle est maintenant réduite hors du fil principal et décodée sans bloquer. Le blocage descend à environ 0,08 s.

## Application mobile (branche `nuit-branchement`)

- **Le produit tombe dans l'onglet Panier** (`lib/cartDrop.tsx`), depuis le « + » d'une carte. Sur la fiche, il tombe dans le bouton panier du haut. L'icône rebondit à l'arrivée.
- **Rideau pour « Commander » et « Envoyer ma demande »** (`components/Curtain.tsx`) :
  - sur le web, l'écran monte du bas au-dessus du panier, qui reste visible et s'assombrit ; à la fermeture, il redescend ;
  - sur iPhone et Android, l'animation native du bas vers le haut est gardée.
- **Le sous-total du panier défile** au lieu de sauter.
- Rien d'autre n'est touché : quai de la fiche, carrousel en arc, photo qui suit, glisser entre onglets.

## Vérifications

| Contrôle | Résultat |
|---|---|
| Animations du rideau, du vol, de la barre, du glisser (`verif/animations.py`) | 12/12 |
| Toucher et pages (`verif/etape3.py`, mis à jour pour le rideau) | 13/13 |
| Glisser au pavé tactile (`verif/glisser.py`) | 6/6 |
| Parcours sans compte, inscription, titres (`verif/logique.py`) | 7/7 |
| Chevauchements sur toute la hauteur, 60 combinaisons page × écran | 0 |
| Barre du bas : ce qu'elle recouvre au repos, particuliers et pros, 4 tailles (`verif/barre_bas.py`) | rien |
| Commande complète dans le rideau, **tour locale** (`verif/rideau_commande_locale.py`) | 8/8 |
| Application : `scripts/test_app.py` (export sans tour, 390×844) | 63/63 |
| Envois à la tour en ligne pendant les tests | aucun |

Captures :
- `final/` : planches d'un vrai navigateur, 12 images par seconde, particuliers et pros ;
- `locale/` : panier, commande et confirmation dans le rideau ;
- `etape3/` ;
- `chevauchements/`.

## Limites, franchement

- **La fluidité dépend de la machine.** Sur ce poste, le premier affichage d'une fiche coûte encore environ 0,15 s. Le début du rideau peut donc sauter légèrement la première fois qu'on ouvre une fiche.
- **Application, mode développement** : à l'ouverture de « Commander », polices et icônes clignotent pendant deux images. Ce défaut existait avant ces changements : vérifié en rejouant le même parcours sans eux. Il n'apparaît pas dans la version de production.
- **Application** : le compteur de l'onglet change dès l'ajout, sans attendre que le produit tombe. Sur le site, il attend.
- Fichiers d'essai périmés à supprimer à la main : `rapport/animations/*.png` (racine), `video/`, `prod/`, `ecran/`, `barre/`. Ce sont des essais intermédiaires, et la suppression groupée m'a été refusée par sécurité.
