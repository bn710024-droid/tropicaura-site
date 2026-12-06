# Validation de commande allégée, et animations pour les nouveaux produits (06/12/2026)

Rien n'est en ligne. Application, tour et ce rapport : commits locaux, en attente de ton OK.

## 1. Valider une commande (application)

**Avant**, pour un client du Sénégal, avant de pouvoir payer :
1. choisir « Valider pour moi » ou « Valider pour un proche » (obligatoire) ;
2. ouvrir « Ajouter votre adresse » et remplir nom, pays, rue et ville (obligatoire) ;
3. toucher « Partager ma position pour le livreur » ;
4. voir un champ e-mail et un champ téléphone ;
5. voir un champ « Un mot pour le livreur ».

**Maintenant** :
- **La position est demandée d'elle-même** à l'ouverture de l'écran : « Livraison à votre position · Position enregistrée pour le livreur. Pas besoin d'adresse. » Elle part avec la commande, et l'application continue de l'envoyer pendant la livraison (déjà en place).
- **Le numéro de l'inscription est déjà rempli**, affiché sur une ligne avec « Modifier ».
- **Plus d'adresse obligatoire.** Le pays vient du compte. « Ajouter une adresse » reste en lien discret, pour qui le veut.
- **Plus de choix « pour moi / pour un proche » obligatoire.** « C'est pour un proche ? » est un lien : il demande le numéro du proche et, si on veut, un lien de localisation.
- **Plus de champ e-mail** : celui du compte est utilisé s'il existe.
- **« Un mot pour le livreur »** est replié derrière « Ajouter un mot pour le livreur ». Le client peut aussi écrire au livreur plus tard, depuis le suivi.
- **Position refusée ou introuvable** : « Pas grave : le livreur vous appellera pour vous trouver », avec un seul champ facultatif « Quartier ou repère ». Le repère part dans la note du livreur.

Résultat mesuré pour un client du Sénégal qui accepte la position : **aucun champ à remplir, aucun choix obligatoire**, on peut toucher « Payer et confirmer » tout de suite. Avec la position refusée : un seul champ, facultatif.

Captures : `app-1-position-accordee.png`, `app-2-position-refusee.png`.

Ce que je n'ai pas changé : le choix « Avec / Sans transport » (il change le prix) et le moyen de paiement.

## 2. Les animations pour tout nouveau produit détouré

**Ce qui marchait déjà** : un produit ajouté dans la tour apparaît sur l'étal, sa photo tombe dans le panier au « + », et le compteur attend qu'elle arrive.

**Le défaut trouvé** : l'application cadre chaque photo d'après une table de proportions écrite à la main pour les 42 produits d'origine. Un produit ajouté dans la tour retombait sur « carré ». Pour une photo haute (un ananas) ou large, l'envol de la carte vers la fiche et la taille sur la fiche étaient faux.

**Le correctif** :
- **Tour** : elle mesurait déjà la proportion de chaque photo au détourage, mais ne la publiait pas. Le catalogue l'envoie maintenant avec la photo.
- **Application** : elle prend cette proportion pour la carte, l'envol vers la fiche, la fiche, l'accueil et la célébration de commande.
- **Préchargement** : les photos de la tour sont chargées d'avance, après l'ouverture de l'application, pour que la première animation n'attende pas le réseau.
- **Site** : pas concerné, il cadre chaque photo d'après l'image elle-même.

**La condition « détouré »** : la tour l'affiche déjà à l'envoi d'une photo. On voit « Fond transparent », ou « Fond plein : non détourée » avec l'avertissement que le produit apparaîtra dans un rectangle. Une photo non détourée s'anime aussi, mais avec son fond.

Test `verif/nouveau_produit.py`, 8/8 : un produit TEST ajouté dans la tour locale, avec une photo d'ananas détourée (282 × 728, proportion 0,387).
- Le catalogue publie la proportion.
- Le produit apparaît sur l'étal.
- Sa photo tombe dans le panier, et le compteur passe à 1 à l'arrivée.
- La fiche le montre à sa vraie proportion (0,40 mesuré), pas en carré.

Captures : `nouveau-1-etal.png`, `nouveau-2-chute-panier.png`, `nouveau-3-fiche.png`. Produit TEST retiré après le test.
