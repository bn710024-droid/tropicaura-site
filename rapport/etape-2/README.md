# Étape 2 — Fiche produit ordinateur, mise en page fixe (29/11/2026)

Vérifié en ligne sur https://tropicaura-site.vercel.app, dans une fenêtre de 1440×900. Chaque capture s'accompagne de mesures automatiques (Playwright).

| Contrôle | Résultat mesuré |
|---|---|
| Barre de fiche | 72 px, transparente : retour, TROPICAURA, cœur et panier. Aucune barre globale, aucune recherche. |
| Premier écran | Section de 900 px exactement (100 vh) ; rien ne défile à l'intérieur. |
| Grille | 12 colonnes, 1440 px au plus, marges de 48 px. La scène occupe x 48→822 (colonnes 1 à 7) ; le titre et la carte, x 846→1392 (colonnes 8 à 12). |
| Produit actif | 520 px, centré dans la scène. |
| Voisins | 4 voisins (à ±35° et ±60°), 140 px, opacité 0,5, flou de 2 px. À 1440 px, ils tiennent entièrement dans la scène et ne touchent jamais le produit. |
| Titre | Ligne fine en Fraunces 300 italique 26 px, puis le NOM en Big Shoulders 900. Une ou deux lignes, avec coupure entre les mots. |
| Carte d'achat | 32 px sous le titre. Son bas est à 800 px (particulier) et à 788 px (pro) : elle ne touche pas les vignettes. |
| Vignettes | À 32 px du bas de l'écran (y 804→868), 7 au plus, centrées sur le produit affiché. |
| Feuilles | Uniquement dans la scène, hors de la zone des vignettes. |
| Contraste du titre (calculé) | Pomme 6,7 · ananas séché 9,72 · baobab 8,02 · bissap 4,6 · grenade 4,64 · banane 11,83 · avocat 10,15 · orange 8,2 : tous ≥ 4,5. |
| Sous le premier écran | Particulier : « À propos » et « Saison ». Pro : « À propos », puis « Logistique », « Conditions de paiement » et « Galerie », chacun affiché seulement s'il est rempli. |

Captures :
- premiers écrans : `b2c-pomme.png`, `b2c-ananas-seche.png`, `b2c-bissap.png`, `b2b-grenade-pro.png`, `b2b-banane-pro.png` ;
- pages entières : `b2c-bissap-page-entiere.png`, `b2b-grenade-pro-page-entiere.png`. On y voit le fond s'assombrir jusqu'en bas et les cartes de verre sombre.

Limite : entre 1024 et 1280 px de large, la scène est plus étroite. Les voisins à ±60° sont alors rognés sur les bords de la scène, ce que la spec permet. Ils ne passent jamais sur le titre ni sur la carte.
