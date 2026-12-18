import type { Dict } from '../fr';

export const product: Dict['product'] = {
  favorites: 'Preferiti',
  addFavorite: 'Aggiungi ai preferiti',
  removeFavorite: 'Rimuovi dai preferiti',
  addFavoriteOf: (name) => `Aggiungi ${name} ai preferiti`,
  removeFavoriteOf: (name) => `Rimuovi ${name} dai preferiti`,
  favAdded: 'Aggiunto ai Suoi preferiti',
  favRemoved: 'Rimosso dai Suoi preferiti',
  cartWithCount: (label, n) => `${label}, ${n} ${n === 1 ? 'articolo' : 'articoli'}`,
  seeCart: 'Vedi il carrello',
  seeRequest: 'Vedi la mia richiesta',

  nextProduct: 'Prodotto successivo',
  prevProduct: 'Prodotto precedente',
  nextOf: (name) => `Prodotto successivo: ${name}`,
  prevOf: (name) => `Prodotto precedente: ${name}`,
  nextInAisle: (name) => `Vedi ${name}, prodotto successivo del reparto`,
  prevInAisle: (name) => `Vedi ${name}, prodotto precedente del reparto`,
  otherProducts: 'Altri prodotti',
  sameAisle: 'Nello stesso reparto',

  about: 'Descrizione',
  season: 'Stagionalità',
  inBox: 'Nella box',
  backToBox: 'Torna alla box',
  bio: 'Bio',
  demo: 'Dimostrazione',
  reviews: (n) => `${n} ${n === 1 ? 'recensione' : 'recensioni'}`,
  notFound: {
    title: 'Prodotto non trovato',
    text: 'Questo prodotto non esiste o non è disponibile nel Suo Paese attuale.',
    cta: 'Torna al mercato',
  },
  notForPros: 'Questo prodotto non è ancora disponibile per i professionisti.',

  quantity: 'Quantità',
  total: 'Totale',
  toComplete: 'Da definire',
  add: 'Aggiungi',
  addNamed: (name) => `Aggiungi ${name}`,
  addToCartNamed: (name) => `Aggiungi ${name} al carrello`,
  addToCart: 'Aggiungi al carrello',
  added: 'Aggiunto',
  addedToCart: (name) => `${name} aggiunto al carrello`,
  contains: (weight) => `Contiene ${weight}`,
  pack: 'Confezione',
  decrease: (label) => `Diminuisci, ${label}`,
  increase: (label) => `Aumenta, ${label}`,

  formats: {
    title: 'Scelga il formato',
    available: (name) => `Formati disponibili per ${name}`,
    initial: 'Prodotto sfuso',
    demoNote: 'Formati e prezzi dimostrativi, da sostituire con i dati del catalogo reale.',
  },

  seeProduct: (name) => `Vedi la scheda di ${name}`,
  inSeasonTag: 'di stagione',
  rightNow: 'In questo momento',
  demoData: 'Dati dimostrativi, da sostituire con il catalogo reale pubblicato dalla torre di controllo.',

  seasonStatus: {
    allYear: 'Disponibile tutto l’anno',
    inSeason: 'In piena stagione',
    out: 'Fuori stagione',
  },
};
