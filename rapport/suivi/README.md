# Suivi de commande : pages « En cours » et « Historique » (06/12/2026)

Le cahier `PROMPT-CLAUDE-CODE-SUIVI-COMMANDE.md` a été exécuté en entier, de l'étape 1 à l'étape 6, sans arrêt entre les étapes (ta demande).

**Rien n'est en ligne. La tour n'est pas modifiée.** Le travail est sur une branche `suivi-commande` dans chaque dépôt :

| Projet | Branche | Point de départ | Commits |
|---|---|---|---|
| Site | `suivi-commande` | `main` 2870959 (compteur, pas encore poussé) | 9243b98, 257592a |
| Application | `suivi-commande` | `nuit-branchement` 6a8c4b9 (compteur, pas encore poussé) | f77ef88 |

## Étape 1 : lecture

Voir `etape-1-lecture.md` (statuts exacts, tableau « besoin → champ », champs manquants proposés).

En résumé :
- Les statuts, l'heure de chaque étape, le pays et les articles existent.
- Le nom du livreur existe dans la tour, mais n'est pas envoyé au client. Son téléphone est réservé à l'équipe.
- Il manque : le temps d'arrivée, le transport des particuliers, la note modifiable et l'avis.
- `photoInPack` n'existe pas. C'est `preview`, la photo du produit dans son emballage, qui joue ce rôle.

## Étape 2 : deux pages séparées

**Site** (adresses) :
- `/commandes` et `/commandes/en-cours/:id` : la commande en cours ;
- `/commandes/historique` : l'historique.

On passe de l'une à l'autre par deux boutons « En cours » et « Historique » en haut à droite.

**Application** :
- l'onglet « Commandes » montre la commande en cours ;
- un bouton « Historique » ouvre un écran à part.

**Page « En cours »** :
- la scène : 520×650 à gauche sur ordinateur ; sur mobile, 4:5 de la largeur et 62 % de l'écran au plus ;
- le titre d'étape, en texte de l'application, jamais dans l'image ;
- 4 pastilles : l'étape en cours est un cercle plein de 36 px avec son icône, les autres font 12 px, avec l'heure sous chaque étape finie ;
- le bloc livreur, à « En route » seulement ;
- le détail repliable : articles, total, adresse.

Avec plusieurs commandes en cours, des cartes défilent au-dessus de la scène.

**Historique** :
- une ligne par commande livrée ou annulée : vignette 56×56 (rayon 14), « Commande … », date, total, « Recommander » ;
- aucune barre d'étapes ;
- la plus récente en premier, 20 par page.

## Étape 3 : une scène par statut

| Statut | Scène |
|---|---|
| En validation (`attente`) | cagette composée, étiquette vierge (*choix : le cahier ne dit rien*) |
| Validée | S1 composée : le tampon s'abat, « ✓ VALIDÉ » |
| Préparation | S2 composée : les produits tombent un à un |
| En route, Sénégal | `S3A_droite` en boucle (moto) |
| En route, hors Sénégal | `S3B_avion` |
| En route, conteneurs (pros, offre au bateau) | `S3C_bateau` |
| Livrée | S4 composée : la porte, les produits, « ✓ LIVRÉ » |

Règles de lecture :
- Vidéos muettes, lues en ligne dans la page. Tant qu'une vidéo n'est pas prête, on montre son image `.webp`, jamais de noir.
- Changement de statut pendant que la page est ouverte : fondu enchaîné, mesuré à environ 480 ms sur le site.
- Animations toujours actives, même si l'appareil demande moins d'animations.

## Étape 4 : cagette personnalisée

**Ordre des couches et placement** : exactement le cahier.
- Couches, de l'arrière vers l'avant : fond, ombre, cagette-fond, produits, cagette-avant, marque.
- 13 emplacements, répartis selon les quantités.
- Rotation et taille tirées au hasard, mais toujours les mêmes pour une même commande (tirage à partir du numéro de commande).
- Chaque produit est assombri selon sa couche et a son ombre de contact.
- 2 feuilles seulement s'il y a un fruit frais.

**Tampon et préparation** : valeurs exactes du cahier (temps, courbes, 60 gouttes d'encre, 14 gouttelettes, onde, flash, secousse, reflet, zoom). La marque épouse l'étiquette (marge 13 %, rotation −3°) :
- site : déformation en perspective (`matrix3d`), encre en multiply, texture de bruit ;
- application : transformation simple, calée sur 3 coins de l'étiquette (voir les limites).

**Échelle des distances.** Le cahier donne des distances en pixels : tampon de 210 px, chute de 720 px, rebond de 18 px. Prises en pixels de l'image de la cagette, le tampon était minuscule à côté de ta vidéo `S1_valide`. Ce sont donc des pixels de la vidéo de 720 px de large. C'est corrigé et comparé à ta vidéo.

**Porte (S4)** :
- Site : l'image est calculée une fois sur un canevas, puis gardée pour la commande. Premier essai : la page était bloquée 1,55 s. Corrigé : 0,1 s au plus.
- Ensuite viennent par-dessus : le zoom, le va-et-vient, l'ombre du feuillage, 4 feuilles sur les bords et 28 éclats.

## Étape 5 : compléments

**Note au livreur et avis.** Ils sont construits mais **cachés tant que la tour ne les accepte pas**. Le signal attendu est le champ `canNote` dans le suivi.
- Note : 200 caractères, modifiable jusqu'à « en route ».
- Avis : feuille du bas ouverte une seule fois, à environ 1 s (mesuré : 0,97 s sur le site, 0,93 s sur l'application). 5 étoiles de 36 px, avec le saut du cœur des favoris ; commentaire de 300 caractères.

**Police des titres** : « Mes commandes », « Favoris » et « Profil » sont en Big Shoulders Black, la police du nom de la fiche produit (« POUDRE DE BAOBAB »).
- Capitales, interlettrage −1 %, interligne 0,95.
- Taille : 56 px sur ordinateur, 40 px sur mobile (mesuré).
- Aucun autre texte n'est changé. Chez les pros, le titre reste « Mes demandes envoyées », comme le bouton.

**États particuliers** :
- **Aucune commande en cours** : cagette vide, « Aucune commande en cours », bouton « Découvrir le catalogue ».
- **Commande annulée** : seulement dans l'historique, badge gris. Pas de « Recommander » si les produits ne sont plus disponibles.
- **Hors connexion** : l'image de la scène, le dernier statut connu et la mention « Hors connexion ». Sur le site, le dernier suivi est désormais gardé dans le navigateur ; avant, la page montrait un instant la mauvaise scène à chaque ouverture.

## Étape 6 : données (proposition, rien n'est appliqué)

Le détail est dans `etape-1-lecture.md`. Tous ces champs passeraient par la réponse existante `GET /api/orders?compte=…` :
- `courier {name, phone}` : seulement le livreur attribué, à « en route » ;
- `etaMin`, saisi dans la tour ;
- `transport` : `moto`, `avion` ou `bateau` ;
- `courierNote` et `review`.

Il faudrait aussi deux envois par le client sur `POST /api/orders` : `action: 'note-livreur'` et `action: 'avis-livreur'`. **Fait le 06/12 avec ton accord** (voir plus bas).

## Vérifications (captures et mesures)

| Contrôle | Résultat |
|---|---|
| Site : `verif/suivi_site.py` (1440×900, suivi de la tour simulé dans le navigateur de test) | 28/28 |
| Application : `verif/suivi_app.py` (390×844, tour locale, suivi simulé ; la vidéo remplit bien le cadre) | 20/20 |
| Application : `scripts/test_app.py` (sans tour) | 63/63 |
| Site, non-régression : animations, « + », glisser, pages, parcours | 16/16, 15/15, 6/6, 13/13, 7/7 |
| Envois vers la tour en ligne | aucun |
| Erreurs de page | aucune |

Captures :
- `desktop/` : les pages et les images des scènes S1, S2 et S4 ;
- `mobile/` : les mêmes en 390×844.

## Relecture du code (agent relecteur)

Aucun défaut grave ou majeur. Six points moyens, tous corrigés et retestés :

1. L'avis ne compte comme fait qu'une fois bien reçu, et c'est noté par compte. « Plus tard » ou un envoi raté le laisse revenir à la visite suivante.
2. Application : une relecture ratée du suivi ne relance plus la scène depuis le début. L'image « Hors connexion » se pose simplement par-dessus.
3. Application : le transport d'une commande pro se déduit du pays du compte, comme sur le site, et non de la destination écrite en texte libre.
4. Application : l'horloge des scènes Validée et Préparation s'arrête une fois la scène jouée.
5. Site : six images de porte gardées au plus ; les plus anciennes sont libérées.
6. Site : à la déconnexion, le suivi gardé dans le navigateur (livreur, note) est effacé.

Point mineur laissé tel quel : pour une commande à enlever, l'étape « En route » garde l'icône de transport dans la ligne d'étapes.

## Mise en ligne (06/12/2026, avec ton OK)

- Site : `main` 8f24e28, application : `nuit-branchement` ff5baa5. Les deux déploiements ont réussi et les pages ont été contrôlées en ligne.
- Défaut vu en ligne : sur un téléphone de 375 px, « MES COMMANDES » se coupait en « COMMANDE / S ». Le titre rétrécit maintenant juste assez pour que le mot le plus long tienne : 40 px dès 430 px, 39 px à 390, 36 px à 375, 26 px à 320. Mesuré sur les trois onglets, captures `mobile/titre-*.png`. Tests de l'application : 63/63.

## Tour : livreur, arrivée, note et avis (06/12/2026, avec ton accord)

**Aucune nouvelle table ni colonne dans Supabase.** Chaque commande est déjà un bloc chiffré : les nouveaux champs y entrent tels quels.

Ce que le client reçoit dans son suivi (`GET /api/orders?compte=…`) :
- **Livreur** (nom et numéro) et **arrivée estimée** : seulement pour un particulier, seulement quand la commande est « en route ». Le numéro vient de la liste des livreurs de la tour.
- **Transport** : seulement si l'équipe l'a choisi ; sinon l'application le déduit, comme avant.
- **Note pour le livreur** et **avis** : particuliers seulement, jamais les pros.

Ce que le client peut écrire (`POST /api/orders`) :
- la note pour le livreur, 200 caractères, jusqu'au départ de la commande ;
- l'avis : de 1 à 5 étoiles et un commentaire de 300 caractères, une seule fois, une fois la commande livrée.

Les deux sont limités par visiteur (10 notes et 5 avis par minute), et chacun ne touche que les commandes de son propre compte.

Côté équipe, dans la fiche de la commande :
- « Arrivée estimée » : dans 10 à 120 min ;
- « Transport montré au client » : automatique, moto, avion ou bateau ;
- la note du client, aussi ajoutée au message WhatsApp de la course ;
- l'avis, avec ses étoiles.

Si l'équipe et le client écrivent au même moment, rien n'est perdu : l'écriture de l'équipe reprend la note, l'avis et la position du client.

**Défaut trouvé et corrigé.** Dans l'application, la feuille « Notez la livraison » pouvait s'ouvrir par-dessus l'accueil au lancement, parce que l'onglet Commandes reste chargé en arrière-plan. Elle ne s'ouvre plus que sur l'onglet Commandes.

| Contrôle (tour LOCALE, éléments TEST retirés après chaque test) | Résultat |
|---|---|
| `verif/tour_suivi.py` : API, refus, droits, écritures simultanées | 37/37 |
| `verif/suivi_bout_a_bout.py` : site ↔ tour, sans simulation | 13/13 |
| `verif/suivi_app_bout.py` : application ↔ tour, sans simulation | 12/12 |
| Tests de la tour (`scripts/test-*.mjs`) | tous réussis, dont `test-stamp` 9/9 |
| Application : `suivi_app.py` et `test_app.py` | 20/20 et 63/63 |

Captures : `bout-a-bout/` (site et application) et `tour/` (fiche de la commande).

**En ligne le 06/12 avec ton OK** : application `nuit-branchement` a03645f, puis tour `nuit-branchement` 666a249. Contrôle en ligne en lecture seule : le suivi répond, le catalogue aussi, et la fiche de commande de la tour contient les quatre nouveaux blocs. Aucune commande TEST n'a été envoyée à la tour en ligne.

À savoir : le numéro du livreur part vers le téléphone du client pendant la livraison. C'est le but du bouton « Appeler », mais n'importe qui connaissant l'identifiant du compte (une longue suite aléatoire) le verrait aussi, comme le reste du suivi.

## Limites, franchement

- **Du texte dans tes vidéos.** `S1_valide`, `S4_livree` et `S4_livree_perso` contiennent « VALIDÉ » ou « LIVRÉ » dans l'image, contre la règle « aucun texte dans les images ». Elles ne servent qu'en secours et hors connexion : les scènes composées écrivent le texte elles-mêmes.
- **Moto** : seule `S3A_droite` tourne en boucle. L'enchaînement droite → face → gauche, « possible » selon le cahier, n'est pas fait.
- **Site, particuliers** : le site ne vend aux particuliers que des produits emballés, donc jamais de feuilles sur la cagette. Les feuilles apparaissent chez les pros (mangue fraîche) et dans l'application.
- **Application, ce qui change par rapport au site** :
  - Pas de flou de mouvement sur iPhone et Android : le flou n'existe que sur le web.
  - La porte est faite de couches superposées, pas d'une image calculée une fois : ni react-native-skia ni expo-image-manipulator ne sont installés, et en ajouter un exige une nouvelle version de l'application.
  - La marque suit l'étiquette par une transformation simple calée sur 3 coins, au lieu d'une vraie perspective. La différence est minime ; la perspective n'était pas prise en compte par la version web de l'application.
- **Pas encore essayé sur un vrai téléphone.** Testé seulement sur la version web de l'application. Le filtre d'assombrissement, le mode multiply et les dégradés radiaux demandent la nouvelle architecture de React Native (0.86 l'a).
- **Commande livrée** : elle reste 24 h sur « En cours » pour qu'on voie la scène « Livrée », puis seulement dans l'historique. C'est mon choix.
- **Enlèvement par le client** (application, sans transport) : pas de voyage montré. La cagette reste, avec le titre « Prête à enlever ».
- **Poids** : le kit pèse 32 Mo dans chaque dépôt. Les PNG d'origine sont gardés comme demandé ; les pages chargent les versions WebP, bien plus légères.
