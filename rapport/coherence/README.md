# Audit des incohérences « Commandes » : application, site et tour (06/12/2026)

Rien n'est en ligne. Commits locaux dans les trois dépôts, en attente de ton OK.

Méthode : une vraie commande suivie de bout en bout sur la tour locale, sans simulation (`verif/parcours_commande.py`), une capture par écran, puis relecture du code de chaque bouton qui change une commande.

## Ce que j'ai trouvé et corrigé

| # | Où | Incohérence | Correction |
|---|---|---|---|
| 1 | Tour, fiche commande | Chaque ligne de statut se touchait dans n'importe quel ordre : de « Livrée », on revenait au premier niveau. L'API acceptait tout. | **Une étape à la fois**, règle commune à l'écran et à l'API. On avance d'une étape ; on revient d'**une seule** étape, après un second appui de confirmation, pour corriger une erreur ; on annule (jamais une commande livrée) ; on rétablit à l'étape où elle s'était arrêtée. Tout saut est refusé avec un message clair. Particuliers et pros. |
| 2 | Tour, page « Statuts » | Le menu déroulant proposait toutes les étapes. | Seules l'étape suivante et l'étape d'avant sont choisissables. |
| 3 | Tour, historique du client | Revenir en arrière ajoutait un passage de plus : le client voyait « Expédiée », puis « En préparation ». | Un retour d'une étape **retire** le passage fautif : le client retrouve exactement l'étape d'avant, avec son heure. |
| 4 | Tour, fiche | Texte faux : « l'application d'achat ne lit pas encore le suivi ». | « Le client voit chaque statut dans son application, de lui-même. » |
| 5 | Tour, message de course | Sans adresse, le livreur recevait « Adresse : SN ». | « Pas d'adresse, suivre la position ci-dessous », ou « appeler le client ». |
| 6 | App, écran de réussite | « Démonstration · paiement simulé », « Rien n'est prélevé dans cette démonstration », « Message (aperçu)… Prototype », alors que l'app est reliée à la vraie tour. | Reliée à la tour : « Paiement à régler », « Réglez 10,80 € par Wave : nous la validons dès réception ». Les textes de démonstration ne restent que dans la version sans tour. |
| 7 | App, messages | « Nous avons bien reçu votre commande **et votre paiement** », alors que l'équipe attend le paiement. | « Nous avons bien reçu votre commande (10,80 €). Elle est validée dès réception de votre paiement par Wave. » |
| 8 | App, écran de réussite | Transport affiché en euros quelle que soit la devise de la commande. | Dans la devise de la commande. |
| 9 | App, « Commandes » | Le message répétait le titre (« Votre livreur est en route » sous « Votre livreur est en route »), et parlait d'adresse alors qu'il n'y en a plus. | Le message dit ce qui se passe : « Il a votre position et vous appelle au +221… si besoin. » |
| 10 | App et site, scènes | Récit illogique, dans le kit lui-même : cagette **pleine** à « En validation » et « Validée », puis **vide** avec l'étiquette redevenue blanche à « Préparation ». | Cagette vide → tampon « VALIDÉ » → le tampon reste, les produits tombent dedans → porte « LIVRÉ ». Animations et valeurs du cahier inchangées. |
| 11 | App, scène « Validée » | Le reflet de lumière débordait du contour de la cagette vide, en traînée claire au-dessus et en dessous. | Reflet limité à une zone toujours à l'intérieur de la cagette. |
| 12 | App et site, « Recommander » | Chaque appui **ajoutait** les quantités : deux appuis doublaient la commande. | « Recommander » remet les quantités de la commande sans les ajouter. Deux appuis ne doublent plus rien. Même chose pour « Renouveler » chez les pros. |
| 13 | App, historique | Le numéro se coupait en « PR- / C4MBU7 ». | « COMMANDE » au-dessus, le numéro sur une seule ligne. |
| 14 | App, titres des onglets | « Commandes », « Favoris », « Profil » en grandes capitales, mais « Mon panier » et « Mes demandes » dans l'ancien style. | Les cinq onglets ont le même titre. |
| 15 | App, pros | Titre « Commande confirmée » sous la pastille « Validée » ; « Confirmée / Expédiée » dans « Demandes ». | Les mêmes mots partout : « Validée », « En route ». |
| 16 | App, avis | La feuille « Notez la livraison » pouvait s'ouvrir par-dessus l'accueil. (Trouvé plus tôt aujourd'hui, en ligne.) | Elle ne s'ouvre que sur « Commandes ». |

Vérifié et **cohérent** :
- Un double appui sur « Payer et confirmer » donne une seule commande.
- La tour reçoit la commande une seule fois.
- Chaque étape réglée dans la tour donne la bonne scène et le bon titre dans l'app.
- Chez les pros, rien n'est en double : « Demandes » garde ce qui attend l'équipe, « Commandes » ce qu'elle a pris en charge.
- L'app en ligne sert bien toutes les vidéos et images des scènes.

## Tests (tour LOCALE, éléments TEST retirés après chaque passage)

| Test | Résultat |
|---|---|
| `verif/tour_statuts.py` : une étape à la fois, sauts refusés, retour retiré de l'historique, annuler et rétablir, pros | 21/21 |
| `verif/parcours_commande.py` : vraie commande de bout en bout, application ↔ tour | 6/6 |
| `verif/tour_suivi.py` : livreur, arrivée, note, avis | 37/37 |
| `verif/nouveau_produit.py` : produit ajouté dans la tour, animations | 8/8 |
| Suivi : site 30/30, application 22/22 (dont « cagette vide avant la préparation » et « tampon gardé ») | ✓ |
| Application sans tour : `scripts/test_app.py` | 76/76 |
| Tests existants de la tour | tous réussis |
| Tests existants du site : animations, « + », glisser, pages, parcours | 16/16, 15/15, 6/6, 13/13, 7/7 |

Captures :
- `rapport/parcours/` : chaque écran du parcours ;
- `rapport/suivi/planche-recit-logique.jpg` : la cagette, de « Validée » à « Livrée » ;
- `rapport/validation/` : validation allégée et nouveau produit.

## Limites, franchement

- **Hors connexion**, l'app montre encore l'image fixe des vidéos du kit, et la vidéo « Validé » du kit montre une cagette pleine. Ce n'est qu'en secours, mais le récit n'y est pas parfait.
- **Pas d'essai sur un vrai téléphone** : tout est vérifié sur la version web de l'application.
- **Machine très chargée** pendant les tests : une ancienne instance du serveur de développement, lancée depuis plus de 30 h, saturait le processeur. Je l'ai arrêtée. Les tests de minutage ont été refaits ensuite et passent.
