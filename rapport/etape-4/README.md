# Étape 4 — Emballages (29/11/2026)

| Contrôle | Résultat |
|---|---|
| Une seule présentation, dans la carte d'achat | Une rangée de puces (vignette, nom, prix) ; la puce choisie est mise en avant. |
| « Autres emballages » et section « Emballages » du bas | Supprimées : 0 occurrence sur la page. |
| Vignette | La photo « emballage seul » (`/formats/sachet.webp`, `/formats/pot.webp`, les mêmes que dans l'app). Sans photo : une icône de boîte, jamais la photo du produit. |
| Choix d'un emballage | Le grand visuel passe à la photo « produit dans l'emballage », en fondu de 300 ms. Pour le baobab : sachet → `baobab-sachet-preview`, pot → `baobab-pot-preview`. |
| Prix, contenu, quantité, total | Mis à jour au choix. Exemple avec le pot : 5,20 €, contient 200 g, 1 pot, total 5,20 €. |

Captures : `baobab-sachet.png`, `baobab-pot.png`.

Photos disponibles aujourd'hui : seulement celles embarquées dans l'app.
- Emballage seul : sachet et pot de mangue séchée, d'ananas séché, de baobab et de bissap.
- Produit dans l'emballage : baobab seulement.

Une photo envoyée depuis la tour (`photo_url`) s'affichera d'elle-même.
