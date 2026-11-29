# Étape 3 — Transition entre produits (29/11/2026)

Vidéo : `transition-3-produits.mp4`, enregistrée en 1440×900 sur le site en ligne. Elle montre trois changements à la flèche → du clavier : pomme → ananas séché → poudre de baobab → poudre de bissap.

Séquence programmée :

| Temps | Ce qui se passe |
|---|---|
| 0 ms | L'ancien titre monte (220 ms), l'ancienne carte s'efface (200 ms), l'ancien produit tourne de 0 à +90° et sort (380 ms). |
| 300 ms | Le fond passe à la nouvelle teinte (600 ms). |
| 380 ms | Le nouveau produit entre : de −90° à 0°, de 0,85 à 1 (650 ms, cubic-bezier(.22,1,.36,1)). |
| 450 ms | Le nouveau titre entre, lettres par le bas, 25 ms d'écart. |
| 650 ms | La nouvelle carte apparaît (250 ms). |

Le titre et la carte sont en AnimatePresence mode="wait".

Mesures image par image dans le navigateur de test :
- jamais deux titres ni deux produits à l'écran en même temps (au plus 1 de chaque sur les 3 changements) ;
- un second appui pendant le verrou est ignoré : chaque appui n'avance que d'un produit ;
- l'adresse change à la fin de la séquence, relevée à 927, 984 et 1135 ms (réglage 900 ms, échantillonnage toutes les ~50 ms).

Réserve : le navigateur de test n'a pas de carte graphique. Il perd environ 150 ms sur la première image du changement, ce qui décale toute la séquence d'autant dans la mesure. L'ordre et les durées sont bons ; le rendu n'a pas été chronométré sur une vraie machine.
