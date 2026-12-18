/** Partie « product » du dictionnaire (référence française) : fiche produit, cartes de l'étal, emballages, saison. */
export const product = {
  // Boutons de la fiche
  favorites: 'Favoris',
  addFavorite: 'Ajouter aux favoris',
  removeFavorite: 'Retirer des favoris',
  addFavoriteOf: (name: string) => `Ajouter ${name} aux favoris`,
  removeFavoriteOf: (name: string) => `Retirer ${name} des favoris`,
  favAdded: 'Ajouté à vos favoris',
  favRemoved: 'Retiré de vos favoris',
  cartWithCount: (label: string, n: number) => `${label}, ${n} article${n > 1 ? 's' : ''}`,
  seeCart: 'Voir le panier',
  seeRequest: 'Voir ma demande',

  // Navigation entre produits
  nextProduct: 'Produit suivant',
  prevProduct: 'Produit précédent',
  nextOf: (name: string) => `Produit suivant : ${name}`,
  prevOf: (name: string) => `Produit précédent : ${name}`,
  nextInAisle: (name: string) => `Voir ${name}, produit suivant du rayon`,
  prevInAisle: (name: string) => `Voir ${name}, produit précédent du rayon`,
  otherProducts: 'Autres produits',
  sameAisle: 'Dans le même rayon',

  // Blocs de la fiche
  about: 'À propos',
  season: 'Saison',
  inBox: 'Dans la box',
  backToBox: 'Revenir à la box',
  bio: 'Bio',
  demo: 'Démonstration',
  reviews: (n: number) => `${n} avis`,
  notFound: {
    title: 'Produit introuvable',
    text: "Ce produit n'existe pas, ou n'est pas proposé dans votre pays actuel.",
    cta: "Retour à l'étal",
  },
  notForPros: "Ce produit n'est pas proposé aux professionnels pour le moment.",

  // Achat (particuliers)
  quantity: 'Quantité',
  total: 'Total',
  toComplete: 'À compléter',
  add: 'Ajouter',
  addNamed: (name: string) => `Ajouter ${name}`,
  addToCartNamed: (name: string) => `Ajouter ${name} au panier`,
  addToCart: 'Ajouter au panier',
  added: 'Ajouté',
  addedToCart: (name: string) => `${name} ajouté au panier`,
  contains: (weight: string) => `Contient ${weight}`,
  pack: 'Emballage',
  decrease: (label: string) => `Diminuer, ${label}`,
  increase: (label: string) => `Augmenter, ${label}`,

  // Choix du format (téléphone)
  formats: {
    title: 'Choisissez votre format',
    available: (name: string) => `Formats disponibles pour ${name}`,
    initial: 'Produit initial',
    demoNote: 'Formats et prix de démonstration : à remplacer par les données du catalogue réel.',
  },

  // Cartes et bandeaux
  seeProduct: (name: string) => `Voir la fiche ${name}`,
  inSeasonTag: 'de saison',
  rightNow: 'En ce moment',
  demoData: 'Données de démonstration — à remplacer par le catalogue réel publié par la tour de contrôle.',

  // Calendrier de saison
  seasonStatus: {
    allYear: 'Disponible toute l’année',
    inSeason: 'En pleine saison',
    out: 'Hors saison',
  },
};
