# Traduction du site Tropicaura — règles de travail

Le site doit s'afficher entièrement dans la langue du visiteur : **fr, en, es, it, pt, ar, nl, de**.
Pas de traduction automatique : chaque phrase est écrite à la main, avec le ton d'une marque premium.

## Le socle (déjà en place, ne pas modifier)
- `src/i18n/langs.ts` (langues), `src/i18n/index.tsx` (`useT`, `tNow`, `formatters`), `src/i18n/fr/index.ts`
  et `src/i18n/<langue>/index.ts` (assemblage), `src/i18n/*/base.ts` et `src/i18n/fr/{common,header,auth}.ts`.
- Exemple complet de conversion : `src/components/Header.tsx` et `src/pages/Auth.tsx`.

## Méthode, pour chaque fichier de ton lot
1. **Remplace chaque texte visible en français** : texte JSX, `aria-label`, `title`, `placeholder`, `alt`,
   messages d'erreur, de toast, de confirmation, textes renvoyés par une fonction et affichés.
   **Ne touche pas** : commentaires, classes CSS, identifiants, clés de données, valeurs envoyées à la tour
   (types de commande, statuts, champs du JSON), données venues de la tour (noms de produits, textes de l'équipe).
2. Dans un composant : `const { t, fmt, lang } = useT();` (import depuis `'../i18n'` ou le chemin relatif juste).
   Hors composant (fichiers `lib/`) : `tNow()` (dictionnaire de la langue affichée).
3. Les clés vont dans **ta partie du dictionnaire** : `src/i18n/fr/<partie>.ts` (déjà déclarée, vide). Clés en
   camelCase, courtes, regroupées par écran : `checkout.payment.title`. Reprends d'abord `t.common.*`
   (Retour, Continuer, Fermer, Prix sur demande…) au lieu de doublonner.
4. **Texte variable = fonction** : `items: (n: number) => …`, `orderOf: (ref: string) => …`. Jamais de phrase
   assemblée de morceaux dans le composant (l'ordre des mots change selon la langue).
   **Pluriels** : écris la règle dans chaque langue (`n === 1 ? … : …` ; arabe : `new Intl.PluralRules('ar').select(n)`
   avec zero/one/two/few/many/other si utile).
5. Écris ensuite **la même partie dans les 7 autres langues** : `src/i18n/<langue>/<partie>.ts`, typée
   `export const <partie>: Dict['<partie>'] = { … }`. Mêmes clés, mêmes fonctions. TypeScript refuse tout oubli.
6. Pays : `countryName(code)` et `countriesNamed()` de `lib/countries.ts` (noms donnés par le navigateur dans la
   langue affichée). Dates : `fmt.date(…)`. Nombres : `fmt.number(…)`. Prix : `money()` de `lib/format.ts`
   (déjà selon la langue).
7. **Arabe (de droite à gauche)** : dans tes fichiers, remplace les classes physiques par les classes logiques
   Tailwind : `ml-/mr-` → `ms-/me-`, `pl-/pr-` → `ps-/pe-`, `left-/right-` → `start-/end-`, `text-left/right` →
   `text-start/end`, `rounded-l/r` → `rounded-s/e`, `border-l/r` → `border-s/e`, `space-x-*` → `gap-*` si besoin.
   Flèches et chevrons directionnels (→, ←, IoArrowForward, IoChevronForward…) : ajoute `rtl:-scale-x-100`
   (ou échange le caractère via le dictionnaire). Ne touche pas aux positions d'animation sans raison claire.
8. **Ne modifie que les fichiers de ton lot et tes parties du dictionnaire.** D'autres personnes travaillent en
   même temps sur les autres fichiers.

## Ton et vocabulaire (glossaire commun)
- Français : vouvoiement, phrases courtes, chaleureux mais précis. Anglais : britannique. Espagnol : Espagne,
  « usted ». Italien : « Lei ». Portugais : du Portugal (« o seu », « encomenda »). Allemand : « Sie ».
  Néerlandais : « u ». Arabe : arabe standard moderne, clair.
- Ne se traduisent pas : TROPICAURA / Tropicaura, F CFA, EXW, FOB, GlobalGAP, WhatsApp, Orange Money, Wave.
- Particuliers = Shoppers / Particulares / Privati / Particulares / الأفراد / Particulieren / Privatkunden.
- Grossistes et importateurs = Wholesalers & importers / Mayoristas e importadores / Grossisti e importatori /
  Grossistas e importadores / تجار الجملة والمستوردون / Groothandels en importeurs / Großhändler und Importeure.
- Commande = Order / Pedido / Ordine / Encomenda / طلب / Bestelling / Bestellung.
- Demande (pro) = Request / Solicitud / Richiesta / Pedido de cotação / طلب عرض / Aanvraag / Anfrage.
- Panier = Basket / Cesta / Carrello / Cesto / السلة / Winkelmand / Warenkorb.
- Rayon = Aisle / Sección / Reparto / Secção / القسم / Afdeling / Abteilung.
- Emballage = Pack / Envase / Confezione / Embalagem / العبوة / Verpakking / Verpackung.
- Campagne (récolte) = Harvest season / Campaña / Campagna / Campanha / موسم الحصاد / Oogstseizoen / Erntesaison.

## Vérification avant de rendre
- `cd site && npx tsc -b --noEmit` : aucune erreur dans TES fichiers (des erreurs passagères ailleurs peuvent
  venir des autres lots en cours).
- Relis tes fichiers : plus aucun texte français visible hors dictionnaire.
- Rends : la liste des fichiers modifiés, les parties remplies, le nombre de clés, et ce dont tu n'es pas sûr.
