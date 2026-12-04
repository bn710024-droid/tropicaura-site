# Réajustement du design — 04/12/2026 (en ligne, `main` = `bfaee29`)

**Vérifié sur https://tropicaura-site.vercel.app** (`en-ligne/`) :

| Contrôle | Résultat |
|---|---|
| Chevauchements | aucun, à part le cœur et le « + » posés sur les cartes, ce qui est voulu |
| Débordement en 1024 px | aucun |
| Glisser entre les pages | 6/6 |
| Animations | 13/13 (une passe à 12/13, image sautée par le navigateur sans écran, puis deux passes à 13/13) |
| Adresses directes et redirections | 16/16 |

La demande pro a été vérifiée contre la tour locale seulement, car tes règles interdisent les envois de test vers la tour en ligne.

## Ce qui change

**Demande pro en plusieurs étapes, comme l'app**
- « Ajouter à ma demande » **n'envoie plus rien**. Le produit s'ajoute à « Ma demande », et le compteur de la barre du haut monte (1, 2, 3…).
- Page **« Ma demande »** :
  - chaque produit avec son mode (avion, bateau), son prix et son total ;
  - quantités modifiables, en respectant le minimum et le palier ;
  - ligne retirée avec « Annuler » ;
  - choix EXW ou FOB, montant indicatif, message facultatif.
- **Envoyer** ouvre une confirmation : la liste exacte de ce qui part, puis « Modifier » ou « Confirmer l'envoi ». La tour reçoit **une seule demande** de plusieurs lignes, avec le message.
- On peut remplir la demande sans compte ; le compte est demandé seulement pour envoyer.
- Vérifié contre la tour **locale** : 11/11 (`demande-verifications.txt`).

**Photos fausses retirées**
- Les photos d'emballage génériques montraient des **oranges séchées**. Le site les affichait pour le bissap, le baobab et l'ananas, dans le panier et dans le choix de l'emballage.
- Sans photo propre au produit, l'emballage s'affiche maintenant avec une icône, et la ligne de panier avec la photo du produit.

**Chevauchements**
- Mesure automatique sur 8 pages Particuliers et 7 pages Pros, en 1366×768, 1440×900, 1280×800 et 1024×768 (`chevauchements/`). Corrigé :
  - **Fiche** : en 1366×768, le cœur de la barre fixe recouvrait le sous-titre. La colonne de droite commence maintenant sous la barre.
  - **1024×768** : toutes les pages débordaient de 118 px, avec « Créer mon compte » coupé. Sous 1280 px, le nom de l'espace laisse la place à la recherche.
  - **Prix long** (« 2 500 F C… ») : passe en taille réduite au lieu d'être coupé.
- Il ne reste que le cœur et le « + » posés sur chaque carte, ce qui est voulu, comme dans l'app.

**Fluidité**
- **Glisser entre les pages** au pavé tactile (deux doigts) ou avec Maj + molette, comme les onglets de l'app :
  - la page suit les doigts ;
  - au bout de la liste, elle résiste comme un élastique (× 0,22) ;
  - elle se pose avec le ressort de l'app (raideur 260, amortissement 30).
  - L'ordre est celui de la barre du haut. Vérifié 6/6 (`../../verif/glisser.py`).
- **Fiche** : glisser à l'horizontale change de produit, même en arrivant directement sur la fiche. L'écouteur n'était jamais posé dans ce cas.
- **Photo de la fiche** mesurée sur l'image affichée, dès son chargement. Elle n'est plus téléchargée deux fois ni cachée pendant la mesure.
- Toucher et transitions de l'étape 3 : toujours 13/13.

**Moins de choses inutiles ou répétées**
- « Disponible » sur chaque carte pro : retiré. Le statut ne s'affiche que s'il apprend quelque chose (Bientôt, Sur programme, Hors saison).
- Bandeau « En ce moment » : retiré. Il répétait des produits de la grille juste en dessous, et le filtre « De saison » les montre déjà.
- Onglet « Découvrir » : caché tant que la tour n'a rien publié.
- « de saison » sur un produit disponible toute l'année : retiré.
- Pastille « Mon panier → » / « Mes demandes → » quand on a un compte : retirée, elle doublait l'icône avec son compteur.
- Panier : une seule corbeille par ligne, celle qui propose « Annuler ».
- Phrase de remplissage de la page Commandes : retirée. Texte « aucune demande » mis à jour.
- Favoris utilise la **même carte** que l'accueil : il y avait deux styles de carte.
- Compteur du panier et de la demande : ne compte que ce qui est réellement proposé dans le pays.

## Ce qui n'est pas fait

- **L'image ajoutée depuis la tour.** La seule photo envoyée depuis la tour est celle du bissap (1er décembre). Elle s'affiche correctement. Si tu parlais d'une autre image, il me faut une capture.
- **L'app mobile.** Mêmes photos d'oranges, mêmes répétitions : rien n'est modifié dans l'app sans ton accord.
- **Lenteur de la tour.** Elle met parfois plus de 5 s à répondre (démarrage à froid). L'écran affiche « Chargement du catalogue… ». Une copie du dernier catalogue gardée dans le navigateur le rendrait instantané : c'est à décider, car pendant une seconde le client verrait les prix de sa visite précédente.

## Lot 2 — galerie, cohérence (04/12/2026, commit `83fd248`, pas encore en ligne)

**Galerie des fiches pros (l'image « superposée »)**
- **Cause.** La visionneuse était rendue à l'intérieur d'un bloc animé de la fiche. Elle se calait sur ce bloc au lieu de l'écran, et se posait en rectangle noir par-dessus la page (`galerie/galerie-avant-*`).
- **Maintenant** (`galerie/galerie-apres-*`) :
  - plein écran, rien autour (fond presque noir et flou) ;
  - le média seul au centre, qui flotte doucement et grandit depuis sa vignette ;
  - une vidéo de téléphone reste verticale, sans bandes noires ;
  - ← → ou glisser pour passer d'un média à l'autre, Échap pour fermer ;
  - la page derrière ne défile plus.
- **Vignettes** : la photo ou l'aperçu de la vidéo, qui apparaît en fondu. Un média dont le lien est cassé est retiré : plus de case vide.
- **Barre de la fiche.** Une fois la page défilée, elle reprend un fond opaque : ses boutons passaient sur les titres « À propos » et « Conditions de paiement ».

**Emballages** : plus d'icône de boîte générique. Sans photo, la pastille montre seulement le nom et le prix.

**Cohérence des parcours** (`../../verif/logique.py` : 7/7)
- **Changer d'espace sans compte.** Après la première visite, c'était impossible. C'est maintenant possible depuis le nom de l'espace dans la barre du haut, ou depuis Profil.
- **Inscription.** Le type de compte et le pays reprennent l'espace et le pays affichés. Un pro qui envoie sa demande ne bascule plus chez les particuliers par erreur.
- **Commander demande un compte**, comme dans l'app : sans compte, la commande ne pouvait jamais être suivie.
- **Titres.** « Mes demandes envoyées » est le même dans la barre et sur la page.

**Contrôles**
| Contrôle | Résultat |
|---|---|
| Chevauchements sur **toute la hauteur** des pages | aucun, sur les 60 combinaisons page × taille d'écran |
| Animations | 13/13 |
| Glisser entre les pages | 6/6 (une passe à 4/6 sur la machine surchargée, puis 6/6) |
| Scène des fiches | identique |
| Demande pro (tour locale) | 11/11 |

**En ligne** (`afe5381`), vérifié sur https://tropicaura-site.vercel.app (`en-ligne-lot2/`) :

| Contrôle | Résultat |
|---|---|
| Chevauchements sur toute la hauteur | 60/60 combinaisons propres |
| Parcours | 7/7 |
| Animations | 13/13 |
| Glisser entre les pages | 6/6 |
| Adresses directes et redirections | 16/16 |

La galerie n'a été vérifiée que sur la tour locale : la tour en ligne n'a encore aucune photo ni vidéo publiée sur un produit pro.

## Lot 3 — plusieurs emballages par produit (04/12/2026, pas encore en ligne)

Principe : dans la tour, chaque produit peut recevoir autant d'emballages qu'on veut (box, paquet, sachet, pot…). Chacun a :
- son prix par devise (F CFA, €, $) ;
- son contenu (pièces, g, kg) ;
- sa description ;
- sa disponibilité par pays ;
- ses photos (emballage seul, produit dans l'emballage).

Le site affiche ce que la tour publie, sans rien inventer.

Testé sur la tour locale avec un produit à 5 emballages (`emballages/`) : Box découverte 20 000, Grand paquet 15 000, Paquet 10 000 (par défaut), Sachet 2 500, Pot 5 000 F CFA.

| Défaut | Avant | Maintenant |
|---|---|---|
| Emballages visibles | Rangée qui défile : « Sachet » coupé, « Pot en verre » caché, sans rien pour le signaler | Grille de 3 par ligne : tous visibles d'un coup, photo comprise |
| Description de l'emballage | Jamais affichée | Affichée sous le prix et le contenu de l'emballage choisi (« 3 sachets de 200 g, une cuillère… ») |
| Photo d'emballage cassée | Icône d'image cassée | Rien : la pastille garde son nom et son prix |
| Nom long à côté d'une photo | Coupé (« Box déco… ») | Sur deux lignes |
| Écran de 768 px de haut | Bouton « Ajouter » sous le bas de l'écran | Titre et espacements ajustés sur les écrans bas : bouton visible sans défiler en 1366×768, 1280×800 et 1440×900, Particuliers et Pros |

Panier : chaque emballage est une ligne distincte. Exemple vérifié : Box 20 000 + 2 sachets 5 000 = 25 000 F CFA.

Contrôles :
| Contrôle | Résultat |
|---|---|
| Chevauchements | 60/60 |
| Animations | 13/13 |
| Envois à la tour pendant les tests | aucun |

**Lot 3 en ligne** (`f094740`), vérifié sur https://tropicaura-site.vercel.app (`emballages/en-ligne/`) :

| Contrôle | Résultat |
|---|---|
| Chevauchements | 60/60 |
| Animations | 13/13 |
| Parcours | 7/7 |
| Bouton « Ajouter » visible sans défiler (baobab, grenade, mangue ; 1366×768, 1280×800, 1440×900) | oui |

Le cas « 5 emballages » n'a été vu que sur la tour locale : aucun produit en ligne n'en a encore autant.
