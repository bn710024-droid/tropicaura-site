# Arcada — Étape 4 : adresses directes et téléphone

04/12/2026. En ligne (`main` = `4905993`). Vérifié sur https://tropicaura-site.vercel.app :
**16 contrôles sur 16** (`verifications-en-ligne.txt`), et les mêmes en local (`verifications-local.txt`).

## Adresses directes (pas de 404)

Déjà en place avant cette étape : `vercel.json` renvoie toute adresse qui n'est pas un fichier
vers l'application du site. Vérifié en ouvrant chaque adresse directement, comme un lien partagé
ou un rechargement :

- `/produit/baobab`, `/panier`, `/favoris`, `/commandes`, `/profil`, `/compte` : réponse 200 et page affichée (`direct-produit-baobab.png`).
- Une adresse inconnue (`/nimporte/quoi`) répond 200 et mène à l'accueil. À la première visite, c'est l'écran « Je suis un particulier / grossiste » qui s'affiche.

## Téléphone et tablette (< 1024 px)

| Écran | Adresse du site | Ouvre |
|---|---|---|
| 375 px | `/produit/baobab` | `tropicaura-app.vercel.app/produit/baobab` |
| 375 px | `/produit/mangue-pro` | `tropicaura-app.vercel.app/produit/mangue-pro` |
| 768 px | `/produit/bissap?x=1` | `tropicaura-app.vercel.app/produit/bissap` |
| 1023 px | `/produit/baobab` | `tropicaura-app.vercel.app/produit/baobab` |
| 375 px | `/panier`, `/` | `tropicaura-app.vercel.app/` |
| 1024 px | `/produit/baobab` | le site reste affiché |

**Limite, à savoir.**

- **Aujourd'hui, l'app ouvre son accueil** même sur `/produit/baobab`. Elle n'a aucune adresse par écran : `NavigationContainer` n'a pas de configuration `linking`.
- Ce chemin ne la casse pas : réponse 200, aucune erreur, testé en 375 px.
- **Seule une fiche a un équivalent** dans l'app. Le panier, les commandes et le reste ouvrent l'accueil de l'app.

## Proposition pour l'app (non appliquée, il faut ton OK)

Dans `app/App.tsx`, donner à `NavigationContainer` une configuration de liens :

```tsx
<NavigationContainer
  linking={{
    prefixes: ['https://tropicaura-app.vercel.app'],
    config: { screens: { Main: '', Product: 'produit/:id' } },
  }}
  …
>
```

Points à vérifier avant de l'appliquer :

- **Compte.** L'app n'affiche ses écrans qu'avec un compte (`if (!account) return <AuthScreen />`). Un visiteur sans compte verra la création de compte, puis l'accueil : il faudrait garder le chemin pour ouvrir la fiche ensuite.
- **Espace.** Un particulier qui ouvre `/produit/mangue-pro` (fiche pro) ne trouvera pas ce produit dans son espace : l'app doit afficher « Produit introuvable » proprement.
- **Gestes.** Le retour en arrière du navigateur et le geste de retour de l'app sont à vérifier sur téléphone.
