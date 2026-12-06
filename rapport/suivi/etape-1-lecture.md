# Suivi de commande — Étape 1 : lecture (aucun code)

Lu le 06/12/2026 dans la tour (`tour/api/orders.js`, `tour/shared/orders.js`), le site (`src/lib/follow.ts`, `src/lib/types.ts`, `src/pages/Orders.tsx`) et l'application (`lib/store.tsx`, `screens/OrdersScreen.tsx`, `components/TrackCard.tsx`).

## 1. Statuts de commande (valeurs exactes, identiques partout)

| Valeur | Tour / site | Application | Pastille de la nouvelle page |
|---|---|---|---|
| `attente` | En validation | En validation | (avant « Validée » : aucune pastille finie) |
| `confirmee` | Confirmée | Validée | **Validée** |
| `preparation` | En préparation | En préparation | **Préparation** |
| `expediee` | Expédiée | Livreur en route / Expédiée / Prête à enlever | **En route** |
| `livree` | Livrée | Livrée / Enlevée | **Livrée** |
| `annulee` | Annulée | Annulée | (historique seulement) |

Pros : en plus du statut, une **étape** (`stage`) : `interet`, `contacte`, `discussion` (= `attente`), `contrat` (= `confirmee`), `preparation`, `livraison` (= `expediee`), `livree`, `annulee` (« Sans suite »). Particuliers et Pros restent séparés : commandes d'un côté, demandes de l'autre.

## 2. Besoin → champ

| Besoin | Où | Existe ? |
|---|---|---|
| Statut et date du statut | `GET /api/orders?compte=` → `status`, `statusAt` | ✅ |
| Heure de chaque étape | même réponse → `history[] {status, at}` et `notifications[] {status, at, title, message}` | ✅ (le site et l'app lisent `notifications`) |
| Pays de livraison | commande gardée sur l'appareil : `country` (site et app) ; tour : `country` | ✅ |
| Mode de livraison local / international | tour : calculé (`isSenegal`) et `delivery` = `domicile` / `aeroport` renvoyé au suivi | ⚠️ déduit, pas de champ `mode_livraison` |
| Transport moto / avion / bateau | Pros : `mode` de chaque ligne (`avion` / `bateau`) ; particuliers : rien | ❌ particuliers (déduit du pays : SN → moto, sinon avion) |
| Livreur : nom | tour : `courier {id, name}` sur la commande | ⚠️ existe dans la tour, **non renvoyé** au suivi du client |
| Livreur : téléphone | tour : `logistics.couriers[].phone`, réservé à l'équipe | ⚠️ existe, **non renvoyé** au client |
| Temps d'arrivée estimé | — | ❌ |
| Articles : id produit, quantité | commande gardée sur l'appareil : `lines[] {id ou productId, qty, qtyText}` | ✅ |
| Articles : photo détourée | site : `lines[].image` ; app : photo du produit (catalogue). Emballés : `format.preview` (photo du produit dans son emballage). Le champ `photoInPack` du cahier **n'existe pas** : c'est `preview`. | ✅ |
| Note au livreur avant livraison | tour : `note` (600 car.), saisie une seule fois au moment de la commande | ⚠️ pas modifiable après l'envoi |
| Avis sur le livreur après livraison | — | ❌ |

## 3. Champs manquants — proposition (rien n'est modifié)

| Champ | Type | Lecture | Écriture |
|---|---|---|---|
| `courier` dans la réponse de suivi | `{ name: string, phone: string }` ou absent | `GET /api/orders?compte=` (seulement au statut `expediee`, seulement le livreur attribué) | déjà réglé par l'équipe (`PUT courier_id`) |
| `eta_min` / `arriveeEstimeeMin` | entier 1–240 ou absent | même réponse (au statut `expediee`) | `PUT /api/orders` `{ id, eta_min }` (équipe, dans la tour) |
| `transport` | `'moto' \| 'avion' \| 'bateau'` | même réponse | `PUT` équipe ; par défaut déduit (SN → moto, sinon avion, pros au conteneur → bateau) |
| `mode_livraison` | `'local' \| 'international'` | même réponse | calculé par la tour (déjà fait en interne) |
| `note_livreur` | texte ≤ 200 car. | même réponse | `POST /api/orders` `{ action: 'note-livreur', compte, reference, texte }` — refusé à partir de `expediee` |
| `avis_livreur` | `{ etoiles: 1–5, commentaire ≤ 300 }`, un seul par commande | même réponse | `POST /api/orders` `{ action: 'avis-livreur', compte, reference, etoiles, commentaire }` — seulement si `livree` et pas encore noté |

L'identifiant du compte (`compte`) sert déjà de clé pour le suivi : il suffirait pour ces deux écritures, avec le même frein anti-rafale que l'envoi des commandes.

**En attendant l'accord** : les pages sont construites pour afficher ces champs **dès que la tour les renverra**. Sans eux, le bloc livreur, la note modifiable et l'avis restent cachés. Ils n'apparaissent que dans les captures de test, avec des données TEST injectées dans le navigateur de test.
