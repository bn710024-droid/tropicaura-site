# Téléphone : bouton muet, lenteur, Safari iPhone (06/12/2026)

Rien n'est en ligne : commits locaux de l'application, en attente de ton OK.

## Bouton « Payer et confirmer » qui ne faisait rien

**Cause.** Le panier mêlait des produits en € (la pomme, vendue au poids) et en F CFA (un sachet). Comme deux devises ne s'additionnent jamais, le total devenait « À confirmer » et le bouton refusait en silence : une vibration, rien à l'écran.

**Correction.**
- La validation demande « Que commandez-vous maintenant ? » et propose une case par devise. On commande les produits d'une devise, et les autres restent dans le panier pour une seconde commande.
- Si le transport n'a pas de tarif dans cette devise, le bouton devient « Envoyer la commande » : notre équipe confirme le transport. Le bouton ne reste plus jamais muet.

Testé avec ton cas exact : pomme en € et sachet en F CFA, compte du Sénégal. Capture : `../validation/app-3-deux-devises.png`.

La vraie cause, c'est que des prix sont saisis dans des devises différentes. La conversion automatique que tu demandes la supprimera (voir plus bas).

## Lenteur sur téléphone (le site renvoie les téléphones vers l'application)

Mesuré comme un téléphone moyen en 4G lente (1,6 Mbit/s, processeur 4 fois plus lent), dans les mêmes conditions avant et après, avec un serveur qui compresse comme Vercel (`verif/poids_mobile.py`) :

| | Avant | Après |
|---|---|---|
| Premier affichage | écran noir | écran d'ouverture en 0,5 à 0,7 s |
| Écran de bienvenue, 1re visite | 30,3 s | 10,3 s |
| Écran de bienvenue, visites suivantes | 28 à 29 s | 1,4 à 2,1 s |

**Causes et corrections :**
1. L'application montrait un écran vide tant que ses 10 polices n'étaient pas chargées, et elle ne les demandait qu'une fois tout son code exécuté. Les polices sont maintenant demandées dès la première seconde, en parallèle du code (`scripts/web-polish.mjs`).
2. Un écran d'ouverture en HTML pur (fond de l'application, anneau vert) s'affiche tout de suite. Il s'efface quand l'application est prête.
3. Les photos et les polices n'avaient aucune consigne de cache sur Vercel : le téléphone les redemandait à chaque visite. Elles sont maintenant gardées un an (leur nom change quand elles changent).
4. La mobylette tirait une police d'icônes de 1,3 Mo pour une seule icône. Elle est remplacée par une image de 1,5 Ko.

**Ce qui reste lourd :** le code de l'application, 660 Ko compressés. Il est fait surtout des bibliothèques de base (animations, React, gestes) et ne se réduit pas sans refonte.

## Safari sur iPhone

- J'ai téléchargé le moteur de Safari (WebKit, avec ton accord) et capturé l'application comme un iPhone 13 (`verif/safari_iphone.py`, captures `../safari/`). Dans ce moteur, les écrans s'affichent proprement : **je n'ai pas reproduit tes « blocs ».**
- Ajouté par précaution, pour iPhone :
  - plus de rectangle gris quand on touche un bouton ;
  - plus de texte grossi quand on tourne le téléphone ;
  - plus de zoom de la page quand on touche un champ.
- **Il me faut une capture d'écran de ton iPhone** qui montre les blocs, pour corriger exactement ce que tu vois : le WebKit de l'ordinateur ne reproduit pas les limites de mémoire graphique d'un vrai iPhone.
