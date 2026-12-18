import type { Dict } from '../fr';

export const product: Dict['product'] = {
  favorites: 'Favourites',
  addFavorite: 'Add to favourites',
  removeFavorite: 'Remove from favourites',
  addFavoriteOf: (name) => `Add ${name} to favourites`,
  removeFavoriteOf: (name) => `Remove ${name} from favourites`,
  favAdded: 'Added to your favourites',
  favRemoved: 'Removed from your favourites',
  cartWithCount: (label, n) => `${label}, ${n} item${n === 1 ? '' : 's'}`,
  seeCart: 'View basket',
  seeRequest: 'View my request',

  nextProduct: 'Next product',
  prevProduct: 'Previous product',
  nextOf: (name) => `Next product: ${name}`,
  prevOf: (name) => `Previous product: ${name}`,
  nextInAisle: (name) => `View ${name}, next product in this aisle`,
  prevInAisle: (name) => `View ${name}, previous product in this aisle`,
  otherProducts: 'More products',
  sameAisle: 'From the same aisle',

  about: 'About',
  season: 'Season',
  inBox: 'In the box',
  backToBox: 'Back to the box',
  bio: 'Organic',
  demo: 'Demo',
  reviews: (n) => `${n} review${n === 1 ? '' : 's'}`,
  notFound: {
    title: 'Product not found',
    text: 'This product does not exist, or is not available in your current country.',
    cta: 'Back to the market',
  },
  notForPros: 'This product is not yet available to professional buyers.',

  quantity: 'Quantity',
  total: 'Total',
  toComplete: 'Coming soon',
  add: 'Add',
  addNamed: (name) => `Add ${name}`,
  addToCartNamed: (name) => `Add ${name} to basket`,
  addToCart: 'Add to basket',
  added: 'Added',
  addedToCart: (name) => `${name} added to your basket`,
  contains: (weight) => `Contains ${weight}`,
  pack: 'Pack',
  decrease: (label) => `Decrease, ${label}`,
  increase: (label) => `Increase, ${label}`,

  formats: {
    title: 'Choose your pack',
    available: (name) => `Packs available for ${name}`,
    initial: 'Loose product',
    demoNote: 'Demo packs and prices, to be replaced with the live catalogue.',
  },

  seeProduct: (name) => `View ${name}`,
  inSeasonTag: 'in season',
  rightNow: 'Right now',
  demoData: 'Demo data, to be replaced with the live catalogue published by the control tower.',

  seasonStatus: {
    allYear: 'Available all year round',
    inSeason: 'In full season',
    out: 'Out of season',
  },
};
