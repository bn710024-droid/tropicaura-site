# Proposition : ranger le mode de transport d'un programme dans la tour

**Rien n'est appliqué.** Cette modification touche la tour, puis un redéploiement manuel
(`vercel --prod` depuis `nuit-branchement`). Il faut ton OK.

## Pourquoi

Le cahier demande qu'un programme porte son mode (avion / bateau). Le site l'envoie maintenant
(`programme.mode`), mais `programmeOf` (`tour/api/orders.js`, vers la ligne 270) ne garde que
les champs qu'il connaît : le mode est perdu. En attendant, le site le recopie en tête des
« Précisions », pour que l'équipe le lise.

## Modification proposée (tour, `api/orders.js`, fonction `programmeOf`)

```diff
+const PROGRAMME_MODES = ['avion', 'bateau', 'standard'];
 …
   const value = {
     calibres: …,
     packaging: clip(g.packaging, 120),
+    // Mode de transport choisi par l'acheteur ; null s'il n'en a pas choisi (ancienne application).
+    mode: PROGRAMME_MODES.includes(g.mode) ? g.mode : null,
     quantity: round2(quantity),
     …
   };
   const line = {
     …
-    mode: null,
+    mode: value.mode === 'avion' || value.mode === 'bateau' ? value.mode : null,
     …
   };
```

## Ensuite

- La page « Programmes » de la tour affiche le mode : à ajouter à côté de la quantité.
- Le site retire la recopie en tête des précisions (une ligne dans `ProgrammeModal.tsx`).
- L'app : `ProgrammeInput` gagne `mode` (`app/lib/transmission.ts`), et sa fenêtre programme propose le même choix. Ce n'est pas indispensable : une app qui n'envoie pas le mode donne `mode: null`.

## Vérification prévue

Sur la tour locale, avec `verif/etape2.py` : le programme reçu porte `programme.mode === 'bateau'`
et la ligne `mode === 'bateau'`.
