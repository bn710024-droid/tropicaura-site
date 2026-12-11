# Suivi de commande immersif (11/12/2026)

Images générées par Baba (19), détourées et compressées par `maquettes/scripts/prep_images.py` :
fonds 9:16 (application) et 16:9 (site), boîte ouverte / couvercle / boîte nouée / sceau, moto, avion, navire.

Scène commune `Journey.tsx` (copie identique dans l'app et le site), animations CSS (transform, opacity) :

- **Validée** : fond noir, l'anneau et la coche se dessinent, s'effacent ; puis l'aube aux baobabs, « MES COMMANDES » et la ligne d'étapes ; puis le titre.
- **Préparation** : les produits de la commande tombent dans la boîte (2 ou 3 par produit, 18 au plus), le couvercle descend, la boîte nouée apparaît, le sceau s'abat.
- **En route** : moto sur la corniche (Sénégal), avion au-dessus des nuages (autre pays), navire (conteneurs pros).
- **Livrée** : la boîte remise à la porte.
- Une scène complète ne se joue qu'une fois par commande et par étape (stockage du navigateur) ; ensuite, état final direct.

Découvrir : bouton Muet retiré (la 1re touche donne le son), bouton Partager (feuille de partage du téléphone, WhatsApp à défaut), vidéo bord à bord, lien `?video=…` qui rouvre la vidéo.

Contrôles : `verif/suivi_immersif.py` (WebKit iPhone 13 et Chromium, 11/11), `verif/suivi_immersif_site.py` (1440×900, 18/18), `verif/decouvrir.py` (7/7), `app/scripts/test_app.py` (81/81).
Captures : ce dossier (`webkit-*`, `chromium-*`, `site-*`).
