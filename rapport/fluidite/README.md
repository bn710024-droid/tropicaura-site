# Application lente sur téléphone : causes et corrections (06/12/2026)

Rien n'est en ligne. Les commits sont locaux (application et site) et attendent ton OK.

Méthode : un iPhone 13 simulé avec un processeur ralenti 4 fois, comme un téléphone moyen. Chaque version est mesurée trois fois, sans tour, donc rien n'est envoyé nulle part. « En ligne » désigne la version actuellement en ligne (commit 61cedcc), reconstruite à l'identique. Script : `verif/fluidite_mobile.py`.

## Ce qui ralentissait l'application

1. **Des rebonds qui ne s'arrêtaient jamais.** C'était la cause principale.
   - La bibliothèque d'animation (Reanimated 4) a changé ses réglages par défaut : un ressort est maintenant 4 fois plus lourd qu'avant.
   - Les 26 ressorts de l'application (icônes de la barre du bas, cœurs, « + », cartes, boutons) étaient réglés pour l'ancien poids.
   - Résultat : chaque rebond était 2 fois plus lent, ce qui donnait la sensation de boutons mous. Ensuite, il continuait d'osciller, de façon invisible, pendant une dizaine de secondes. Pendant tout ce temps, l'écran entier était recalculé 60 fois par seconde.
   - Chaque appui en ajoutait un. Plus on se servait de l'application, plus elle ralentissait.
   - **Correction :** un seul réglage commun, `lib/spring.ts` (poids normal, arrêt dès que le mouvement devient imperceptible). Les 26 ressorts l'utilisent maintenant.
2. **Les 5 pages étaient toutes dessinées l'une sur l'autre**, même celles qu'on ne voit pas. Chaque image d'animation retraitait donc les 5.
   - **Correction :** une page à plus d'un cran de celle affichée n'est plus dessinée.
   - Elle garde sa position de défilement.
   - Le glissement du doigt entre pages marche comme avant : vérifié avec des captures au milieu du geste.
3. **Changer d'onglet redessinait tout.** Toucher un onglet redessinait tout l'étal et ses 42 cartes.
   - **Correction :** l'onglet affiché est rangé à part, et le contenu des pages ne se redessine plus à chaque appui.

## Mesures : en ligne, puis corrigée

| Situation | En ligne | Corrigée |
|---|---|---|
| Défilement après quelques cœurs et « + » touchés | 39 à 41 images/s | **54 à 59 images/s** |
| Repos après un passage par les onglets | 18 à 26 images/s, processeur occupé à 39–80 % | **56 à 60 images/s, 0 %** |
| Délai entre le toucher d'un onglet et son changement | 0,57 à 1,13 s | **0,27 à 0,63 s** |
| Défilement à froid (aucun appui avant) | 36 à 39 images/s | 39 à 42 images/s |

Ces chiffres sont pris avec un processeur 4 fois plus lent. Sur un iPhone récent, tout est plus rapide, mais les rapports entre avant et après restent les mêmes.

## Les « blocs » dans Safari sur iPhone

Je ne les reproduis toujours pas : le moteur de Safari sur ordinateur montre des écrans propres (capture `safari-apres.png`).

Cause la plus probable :
- Les 5 pages empilées et les rebonds sans fin demandaient beaucoup de mémoire graphique.
- Quand un iPhone en manque, Safari laisse des rectangles vides ou noirs à l'écran.

Les corrections 1 et 2 réduisent fortement ce besoin. **À vérifier sur ton iPhone une fois en ligne.** Si des blocs restent, une capture d'écran me dira exactement lesquels.

## Adresse : tropicaura-site.vercel.app pour tout le monde

Avant, un téléphone qui ouvrait le site était renvoyé vers `tropicaura-app.vercel.app`. Maintenant, l'adresse du site sert directement l'application sur téléphone (`site/middleware.js`), et l'adresse ne change plus.
- **Téléphone :** l'application s'ouvre dès la première page.
- **Écran étroit sur ordinateur, ou iPad en portrait :** la page se recharge une fois, et l'application s'ouvre.
- **Écran large :** le site.
- **Garde-fou :** si l'application ne vient pas, la page fait un seul essai, puis revient à l'ancienne adresse. Elle ne peut pas tourner en boucle.

**À savoir :** un compte et un panier gardés sur le téléphone sont liés à l'adresse. Ce qui a été créé sur `tropicaura-app.vercel.app` n'apparaîtra pas sous `tropicaura-site.vercel.app`. Il faudra se reconnecter ou recréer les comptes TEST.

Le choix de l'application ou du site est vérifié (`verif/middleware_site.mjs`, 10/10). Il ne peut être testé de bout en bout qu'en ligne : je le vérifierai juste après la mise en ligne.

## Tests

| Test | Résultat |
|---|---|
| Application sans tour, `scripts/test_app.py` | 81/81 |
| Suivi, application (tour locale), `verif/suivi_app.py` | 22/22 |
| Suivi de bout en bout, `verif/suivi_app_bout.py` | 12/12 |
| Vraie commande de bout en bout, `verif/parcours_commande.py` | 6/6 |
| Compteur du panier, `verif/app_compteur.py` | 4/4 |
| Middleware du site, `verif/middleware_site.mjs` | 10/10 |
| Animations « + », cœur, rideau (`verif/app_rideau.py`) | planches vérifiées |
| Moteur de Safari, 10 écrans (`verif/safari_iphone.py`) | aucune erreur |

## Limites, franchement

- **Pas d'essai sur un vrai iPhone.** Tout est mesuré dans des moteurs simulés.
- **Le défilement à froid ne gagne que 2 à 3 images par seconde.** Ce qui reste vient du poids de l'application (React Native sur le web) et du geste de glissement entre pages, qui écoute chaque mouvement du doigt. Aller plus loin demanderait de revoir ce geste.
