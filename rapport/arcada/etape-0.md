# Arcada — Étape 0 : lecture (aucun code modifié)

04/12/2026. Lu : le zip arcada (`entrants\arcada-2026-12-04`), la tour (`tour`, branche
`nuit-branchement`, commit `650481f` = la production), l'app (`app`, `nuit-branchement`, `0a27fb5`).
Vérifié en ligne : `GET /api/catalog?v=2` pour SN, FR, MA et US, et le site en 1440×900.

## 0. Ce qu'est le zip

Le zip, c'est **notre site au commit `f7559e7`**, avec 5 fichiers modifiés :

- `ProductDesktop.tsx` : la scène ;
- `ProgrammeModal.tsx` : la fenêtre « Faire un programme » ;
- `SplitTitle.tsx` : l'interligne du titre ;
- `Product.tsx` : un fondu ;
- `tower.ts` : les aperçus du baobab supprimés.

Tout le reste est identique octet par octet. Conséquence : le branchement que demande le cahier
existe déjà. Il n'y a pas de données en dur à remplacer (voir § 2). Le vrai travail, c'est de
reporter la nouvelle scène dans le site, puis de corriger les écarts listés au § 3.

## 1. Chaque donnée affichée : sa source dans la tour

Toutes les lectures du catalogue passent par la même adresse :
`GET <tour>/api/catalog?v=2&espace=b2c|b2b&pays=XX&lang=fr`.

C'est la fonction `resolveDocument` (`tour/shared/resolve.js`) qui calcule le catalogue pour le pays demandé.
Côté site, la lecture se fait dans `lib/tower.ts` (`fetchCatalog`, relue toutes les 60 s) puis dans `lib/catalog.ts` (`productOf`).

### Particuliers (`espace=b2c`)

| Donnée affichée | Champ exact de la tour | Où le site la lit | État |
|---|---|---|---|
| Liste des produits | `products[]` | `siteCatalog` | ⚠ contient aussi les produits frais (`b2c: 'frais'`), voir § 3.1 |
| Nom, variété, origine, description | `products[].name`, `.variety`, `.origin`, `.description` | `productOf` | OK |
| Teinte de la fiche | `products[].tint` | `pageTheme(tint)` | OK |
| Saison (mois) | `products[].months` | `season` | OK |
| Bio | `products[].bio` | `bio` | OK |
| Photo du produit nu (accueil, voisins) | `products[].photo` = `{url}` ou `{asset}` | `photoUrl()` → URL, sinon `<tour>/produce/<asset>.webp` | OK |
| Prix de la carte | `products[].price` + `.currency` (= premier emballage, devise du pays) | `price`, `currency` | OK pour les emballés |
| Devise du visiteur | `resolved.currency` (XOF / EUR / USD selon `shared/zones.js`) | `doc.resolved` | OK |
| Emballages | `products[].formats[]` : `id`, `label`, `detail`, `grams`, `price`, `currency`, `noun`, `unitLabel`, `step`, `min`, `max` | `formatsOf` | OK |
| Emballage par défaut | `formats[].isDefault`, plus l'ordre (le défaut en premier) | le site prend `formats[0]` et ne lit pas `isDefault` | ⚠ bug de la tour, voir § 3.2 |
| Photo de l'emballage / du produit dans l'emballage | `formats[].photo`, `formats[].preview` (`{url}` ou `{asset: 'format:<p>:<e>'}`) | `photoUrl()` + `EMBEDDED_PACK_PHOTOS` | ⚠ seuls `sachet` et `pot` sont embarqués ; `sachet-senegal` n'a pas de photo |
| Prix « à compléter » | `formats[].price: null` | `noPrice` | OK |
| Rayons | `categories[]` (`id`, `label`, `image`) | `CategoryRail` | OK |
| Filtres « Tout » / « De saison » | `filters.all`, `filters.season` | `CategoryRail`, `HomeDesktop` | OK |
| Bandeau d'annonce | `campaigns[]` | `HomeDesktop` | OK (aucune annonce publiée aujourd'hui) |
| Forfait transport | `resolved.transport` (`zone`, `label`, `fee`, `currency`, `home`) | `Checkout`, `placeOrder` | OK (`fee: null` = à confirmer) |
| Moyens de paiement | `payments[]` | `Checkout` | OK |
| Message « produit introuvable » | `productRequest` | typé dans `tower.ts` | ⚠ le formulaire ne l'utilise pas ; ses textes sont dans le site |
| Mention « exemple » | `example` (document), `products[].demo` | non repris par `productOf` | OK : jamais affichée |

### Pros (`espace=b2b`)

| Donnée affichée | Champ exact de la tour | Où le site la lit | État |
|---|---|---|---|
| Offres et prix | `products[].offers[]` : `mode` (avion / bateau / standard), `unit`, `min`, `step`, `max`, `currency`, `EXW`, `FOB` | `offersOf`, `BuyCard` | OK |
| Prix sur demande | `offers[].EXW` / `.FOB` à `null` | `noPrice` | OK |
| Devise du groupe | `offers[].currency` (Europe €, Amérique du Nord $, Afrique F CFA, reste $ : `shared/pro.js`) | | OK |
| Statut | `pro.status` (`disponible`, `bientot`, `programme`, `hors_saison`) | `BuyCard` | OK |
| Compte à rebours « Bientôt » | `pro.campaign.start` | `BuyCard`, `HomeDesktop` | OK |
| Calibres, variétés, emballage, qualité, volume | `pro.calibres`, `.varieties`, `.packaging`, `.quality`, `.volume` | fiche, `ProgrammeModal` | OK |
| Logistique | `pro.logistics.port`, `.airport`, `.station` | fiche | OK |
| Conditions de paiement | `pro.terms` (texte) | fiche | OK |
| Badge GlobalG.A.P | `pro.globalgap` | `BuyCard` | OK |
| Galerie | `pro.media[]` (`kind`, `url`, `poster`, `caption`) | `Gallery` | OK |
| Programmes acceptés | `pro.programmes` | `BuyCard` | OK |

### Actions et comptes

| Donnée | Source dans la tour | Où le site la range | État |
|---|---|---|---|
| Panier | `POST /api/orders` `{type:'panier', account:{id,secret}, lines, updatedAt}` | `localStorage` seulement | ✗ jamais envoyé : la tour ne voit pas les paniers du site (l'app, elle, les envoie via `cartSync.ts`) |
| Favoris | aucune API dans la tour | `localStorage` | OK, comme l'app |
| Commande particulier | `POST /api/orders` `{type:'commande', …}` | `placeOrder` | OK, même format que l'app |
| Demande pro | `POST /api/orders` `{type:'demande_professionnelle', …}` | `sendProRequest` | OK |
| Programme | `POST /api/orders` `{type:'programme', programme:{calibres, packaging, quantity, unit, start, end, frequency, destination, details}}` ; compte obligatoire (refus côté tour sans `customer.accountId`) | `sendProgramme` | OK |
| Produit introuvable | `POST /api/orders` `{type:'produit_introuvable', …}` | `submitMissingProduct` | OK |
| Suivi | `GET /api/orders?compte=<id>` (statut, étape, historique, notifications ; aucune donnée personnelle) | `lib/follow.ts` | OK, jamais testé avec une vraie commande |
| Compte | aucune API : l'identifiant `web-…` et le secret sont créés dans le navigateur | `localStorage` | ✗ pas de reconnexion possible (déjà connu) |
| Publications | `GET /api/publications?public=videos\|photos&espace=` | `fetchPublications` | OK (rien de publié) |

## 2. Ce qui est en dur dans le site

| Élément en dur | Fichier | Jugement |
|---|---|---|
| Adresse de la tour par défaut `https://tropicaura-tour.vercel.app` (variable `VITE_TOWER_URL`, pas `VITE_CONTROL_TOWER_URL` comme dans le cahier) | `lib/tower.ts:10` | à renommer si tu tiens au nom du cahier |
| Photos d'emballage embarquées `format:<p>:sachet` et `format:<p>:pot` (4 produits) | `lib/tower.ts` | nécessaire tant que la tour n'envoie pas de photo d'emballage. **Le zip a supprimé les deux aperçus du baobab** : régression |
| Pays par défaut = celui du navigateur (`fr-FR` → FR), et SN seulement en dernier recours | `lib/tower.ts` `browserCountry()` | ✗ le cahier veut SN par défaut |
| Aucun sélecteur de pays sans compte (le pays ne se change que dans Profil et à l'inscription) | `Header.tsx` | ✗ le cahier veut un sélecteur visible |
| Liste des pays (noms en français) | `lib/countries.ts` | donnée de référence, acceptable |
| Règles de quantité par défaut si la tour n'en envoie pas (`DEFAULT_RULES`) | `lib/catalog.ts` | secours, acceptable |
| `kcal`, `fibres`, `vitC` à 0 | `lib/catalog.ts` | non affichés, à supprimer |
| Textes de l'écran de choix (« Produits séchés et transformés… », « Offres avion et bateau… ») | `VisitorChoice.tsx` | textes de l'interface |
| Textes du formulaire « produit introuvable » (la tour publie les siens dans `productRequest`) | `MissingProductForm.tsx` | ✗ à brancher |
| Références de commande `TA-…`, `PRO-…`, `PRG-…` | `StoreContext.tsx` | comme l'app ? à vérifier |
| Valeurs d'animation « transposées » (ressort 520 / 30, appui 0,94) | `lib/motion.ts` | ✗ ce ne sont pas celles de l'app : `PressableScale` a amortissement 14 / raideur 280, `HeartButton` 7 / 320, `Tap` 13 / 300 (étape 3) |
| Couleurs écrites en dur dans `ProgrammeModal` (`#11140d`, `#a8d54f`…) | zip seulement | ✗ ignorent la teinte du produit |
| 40 photos `public/produce/*.webp` et `public/campaigns/*` | `public/` | jamais utilisées (les photos viennent de la tour) : poids mort |
| Mode débogage sur la touche **D** (cadres rouges, mesures) | zip, `ProductDesktop.tsx` | ✗ à retirer |
| Scripts designarena | zip `index.html` | retirés du site en ligne le 04/12 (commit `aa26644`) ; toujours présents dans le zip |

## 3. Écarts trouvés pendant la lecture

### 3.1 Les particuliers voient la pomme, en euros, partout (vérifié en ligne)

- **Ce qu'on voit.** Au Sénégal, l'accueil montre « Pomme 3,20 € / kg » à côté de « Poudre de Baobab 2 500 F CFA ». Au Maroc et aux États-Unis, la pomme est le seul produit, et toujours en euros.
- **D'où ça vient.** Dans la tour (`resolveRetail`), un produit frais garde `currency: 'EUR'` quel que soit le pays.
- **Pourquoi c'est un problème.** Le cahier veut des produits emballés seulement, et le dollar pour « le reste du monde ».
- **Ce qui protège déjà.** Un panier qui mélange deux devises est bloqué au paiement (« Séparez votre commande par devise »). Aucune devise n'est donc additionnée, mais le client tombe sur ce blocage.
- **Correction côté site (étape 1).** Ne garder que les produits avec `packed: true`.
- **Correction côté tour.** Le réglage qui vend la pomme aux particuliers (déjà noté dans PASSATION).

### 3.2 L'emballage par défaut n'est jamais respecté (bug de la tour)

- `shared/zones.js` `packsFor` cherche `k.is_default`, alors que `resolve.js` lui passe des emballages au format v2, où le champ s'appelle `isDefault`.
- Résultat : l'emballage coché « par défaut » dans la tour n'est jamais mis en premier.
- Aujourd'hui, tous les emballages ont `isDefault: false`, donc le bug ne se voit pas encore.
- **Correction côté tour** : une ligne (`k.is_default || k.isDefault`), plus un redéploiement manuel, qui demande ton OK.
- **Correction côté site** : ouvrir la fiche sur `isDefault`, sinon sur le premier emballage.

### 3.3 Paniers Particuliers et Pros mélangés

- Le site garde **un seul** panier dans le `localStorage`, quel que soit l'espace.
- « Ajouter à ma demande » (Pros) vide tout le panier, y compris des lignes Particuliers.
- Le cahier veut deux paniers séparés. À faire à l'étape 1 ou 2.

### 3.4 Les paniers du site n'arrivent pas dans la tour

- L'étape 2 demande que les paniers apparaissent dans la tour. L'app les envoie (`type: 'panier'`), le site non.
- Ce type d'envoi existe déjà dans la tour : il n'y a pas d'API à créer.

### 3.5 Commandes de test

- La tour enregistre toute commande reçue avec `is_example: false`. Il n'existe aucun marqueur TEST.
- Tester « chaque action apparaît dans la tour » crée donc de vraies lignes dans tes données réelles.
- Il faut soit un marqueur dans la tour (modification à signaler), soit ton accord pour quelques envois réels que tu supprimeras toi-même.

### 3.6 Catalogue de la tour encore « exemple »

- En production : `example: true` sur tout le document, et `demo: true` sur chaque produit (marqué « Exemple » dans la tour).
- Le site n'affiche jamais ces mentions : c'est correct.
- En revanche, le jour où tu retires les exemples, le catalogue peut être vide. Le cahier l'interdit, et aucune règle de secours n'est définie.

### 3.7 Suivi sans secret

`GET /api/orders?compte=<id>` répond à quiconque connaît l'identifiant du compte. La réponse ne
contient que la référence, le statut et les dates, pas de données personnelles. C'est le même
fonctionnement que l'app. Je le signale sans proposer de changement.

## 4. Ce que je propose pour l'étape 1 (rien n'est fait, j'attends ta validation)

1. Reporter dans le site la nouvelle scène du zip (voisins espacés, ombre au sol, produit posé),
   **sans** la touche D, **avec** les aperçus du baobab, et avec la fenêtre programme aux
   couleurs de la teinte.
   - Point à trancher : garder ou non le logo TROPICAURA sur la fiche (le zip l'a retiré).
2. Particuliers : seulement `packed: true`, ouverture sur `isDefault`.
3. Pays : SN par défaut, sélecteur visible dans la barre du haut, mémorisé.
4. Deux paniers séparés (`b2c` / `b2b`).
5. Captures 1440×900 avant / après, puis arrêt.
