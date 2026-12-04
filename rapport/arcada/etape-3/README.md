# Arcada — Étape 3 : toucher et transitions comme l'app

04/12/2026. Valeurs relevées dans le code de l'app (`app`, branche `nuit-branchement`), reprises
sur le site avec framer-motion, puis **mesurées image par image** dans le navigateur, en 1440×900,
sur le build de production servi en local. Résultat : **13 contrôles sur 13**. Le détail est dans
`verifications.txt` et les relevés bruts dans `mesure-*.json`.

## Tableau app → site

| Effet | Fichier de l'app | Valeurs de l'app | Site | Mesuré sur le site |
|---|---|---|---|---|
| Appui sur un bouton ordinaire | `components/Tap.tsx` | 0,97 en 80 ms (withTiming) ; relâché : ressort amortissement 13 / raideur 300 | `lib/press.ts` (`PRESS.button`), sur **tout** bouton ou lien | 0,97 ; rebond 1,0084 (la théorie donne ≈ 1,008) ; retour à 1 |
| Appui sur une carte produit | `components/ProductCard.tsx` | 0,97 en 100 ms ; ressort 14 / 260 | `data-press="card"` (accueil, Favoris) | 0,97 ; rebond ≈ 1,006 ; retour à 1 |
| Favori (cœur) | `components/HeartButton.tsx` | bouton 0,84 ; icône 0,72 en 80 ms puis ressort 7 / 320 | `data-press="heart"` (cartes, fiche) | bouton 0,84 ; icône 0,72 puis rebond jusqu'à ≈ 1,15 ; retour à 1 |
| « + » d'une carte | `components/ProductCard.tsx` | bouton 0,86 ; icône 0,8 en 80 ms puis ressort 8 / 320 | `data-press="add"` | bouton 0,86 ; icône 0,8 puis rebond |
| Bouton « Ajouter » de la fiche | `screens/ProductScreen.tsx` (PressableScale) | 0,94 en 90 ms ; ressort 14 / 280 ; « Ajouté » + coche pendant 1,6 s | `data-press="dock"` ; « Ajouté » / « Ajouté à ma demande » 1,6 s | 0,94 ; « Ajouté » puis retour |
| Total qui « saute » | `components/Motion.tsx` (BumpText) | 1,08 en 90 ms puis ressort 11 / 260 | `components/BumpText.tsx`, ajouté aux totaux de la fiche | 1,08 puis creux 0,975 (rebond du ressort) |
| Entrée d'une carte | `components/ProductCard.tsx` (FadeInDown) | opacité 0, +25 px, 420 ms, courbe inOut quad ; décalage 55 ms (six premières) | `lib/motion.ts` (`listItem`, `cardDelay`) | départ +25 px opacité 0 ; en place en ≈ 360 ms après le premier mouvement détecté (relevé toutes les ≈ 24 ms) |
| Changement de page | `screens/MainScreen.tsx` (DesktopPage) | entrée 320 ms (fondu + 14 px), sortie 140 ms, Easing.out(cubic) | `lib/motion.ts` (`pageVariants`) | +14 px → 0, opacité 1 ; ≈ 580 ms au total (sortie 140 + entrée 320 + montage) |
| **Bulle depuis le point de clic** | **aucun : l'app n'a pas cet effet** | — | `lib/press.ts` (`BUBBLE`) : cercle de la couleur du texte, 450 ms, courbe du vol de photo de l'app (0,33, 1, 0,68, 1), opacité 0,24 → 0,18 → 0 | apparaît au clic, disparaît ensuite (aucune bulle restante) |

Animations toujours actives : `MotionConfig reducedMotion="never"`, et le module d'appui
n'écoute pas la préférence système.

## Ce qui a changé dans le code

- **`lib/press.ts` (nouveau)** : un seul module branché sur tout le document. Il gère la bulle, l'enfoncement et le rebond, ainsi que le saut d'icône du cœur et du « + ». Il anime la propriété CSS `scale`, qui s'ajoute aux transformations existantes ; un élément peut le refuser avec `data-press="none"`.
- **Anciens enfoncements retirés.** Les `whileTap` locaux, la règle CSS `.press:active` et le `whileTap` de `pressTap` étaient tous différents de l'app et se seraient ajoutés au toucher commun.
- **Entrée des cartes au premier affichage.** Les grilles de l'accueil et de Favoris ont leur propre `AnimatePresence`. Celui des pages (`initial={false}`) bloquait l'entrée des cartes au premier affichage : elles apparaissaient sans animation.
- **Ressorts à vitesse de départ nulle**, comme `withSpring` après `withTiming` dans l'app. Sans ça, framer-motion reprend la vitesse acquise et le total montait à 1,107 au lieu de 1,08.

## Ce qui n'est pas repris, et pourquoi

- **Bulle.** Elle n'existe pas dans l'app ; ses valeurs sont donc un choix, signalé ici.
- **Glissement de la fiche** (`slide_from_right`, « la photo suit » de `lib/flight.tsx`). L'app le **désactive elle-même sur ordinateur** (`if (… desktop …) return`). La fiche garde la transition arcada que tu as validée (rotation et fondu en 900 ms).

## Contrôles

- `tsc` sans erreur, build OK, ESLint 24 erreurs comme sur `main` (aucune ajoutée).
- Aucune erreur dans la console, aucun envoi vers la tour pendant les mesures.
- Les contrôles de l'étape 1 ont été rejoués (`regression/`) : identiques.
