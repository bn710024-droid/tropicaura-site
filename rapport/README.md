# Rapport — audit du site, ordinateur (29/11/2026)

Site : https://tropicaura-site.vercel.app (dépôt bn710024-droid/tropicaura-site, branche main).

Sur téléphone (< 1024 px), le site redirige vers l'app web, comme demandé ; l'étape 5 est donc ignorée.

| Étape | État | Preuves |
|---|---|---|
| 1 — Bloquants | Fait, vérifié en ligne | `etape-1/` |
| 2 — Fiche produit en mise en page fixe | Fait, vérifié en ligne (mesures et captures) | `etape-2/` |
| 3 — Transition séquencée | Fait, vidéo de 3 changements | `etape-3/transition-3-produits.mp4` |
| 4 — Emballages dans la carte | Fait, vérifié en ligne | `etape-4/` |
| 5 — Téléphone | Ignorée (redirection vers l'app) | — |
| 6 — Barre du haut et pages | Fait, vérifié en ligne | `etape-6/` |
| 7 — Langues FR/EN/NL/AR, SEO | **Pas commencée** | — |

## Ce qui reste

1. **Étape 7.** Rien n'est fait :
   - langues : anglais, néerlandais, et arabe avec une mise en page de droite à gauche ;
   - SEO : titre et description par page, données structurées Produit, sitemap, robots.
2. **Connexion à un compte existant.** Le site sait seulement créer un compte, rangé dans le navigateur :
   - un client qui a un compte dans l'app ne peut pas le rouvrir sur le site ;
   - un compte créé sur un ordinateur n'existe pas sur un autre.
3. **Suivi d'une vraie commande.** Le code lit le suivi sur la tour (`GET /api/orders?compte=…`). Il a été vérifié avec un compte TEST : la réponse, vide, est bien lue. Il n'a pas été vérifié avec une vraie commande passée depuis le site, car il aurait fallu en créer une dans la tour.
4. **Photos d'emballage.** Seules celles de l'app existent : sachet et pot, plus l'aperçu « dans l'emballage » du baobab. Les autres emballages montrent l'icône de boîte tant qu'aucune photo n'est envoyée depuis la tour.
5. **Découvrir.** La page est vide aujourd'hui, car la tour n'a publié aucune vidéo ni photo.
6. **Rendu de la transition sur une vraie machine.** La séquence a été vérifiée dans un navigateur sans carte graphique. Elle n'a pas été chronométrée sur une vraie machine.
7. **Cohérence des cartes produit.** L'accueil et Favoris n'utilisent pas le même composant : le contenu est le même, le dessin diffère un peu.
8. **Hors site :**
   - la pomme est toujours vendue aux particuliers. C'est un réglage de la tour, une donnée du propriétaire, que je n'ai pas modifié ;
   - la redirection téléphone mène à l'accueil de l'app, pas au même produit, car l'app n'a pas d'adresse par écran.
