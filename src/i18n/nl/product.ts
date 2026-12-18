import type { Dict } from '../fr';

export const product: Dict['product'] = {
  favorites: 'Favorieten',
  addFavorite: 'Toevoegen aan favorieten',
  removeFavorite: 'Verwijderen uit favorieten',
  addFavoriteOf: (name) => `${name} toevoegen aan favorieten`,
  removeFavoriteOf: (name) => `${name} verwijderen uit favorieten`,
  favAdded: 'Toegevoegd aan uw favorieten',
  favRemoved: 'Verwijderd uit uw favorieten',
  cartWithCount: (label, n) => `${label}, ${n} ${n === 1 ? 'artikel' : 'artikelen'}`,
  seeCart: 'Winkelmand bekijken',
  seeRequest: 'Mijn aanvraag bekijken',

  nextProduct: 'Volgend product',
  prevProduct: 'Vorig product',
  nextOf: (name) => `Volgend product: ${name}`,
  prevOf: (name) => `Vorig product: ${name}`,
  nextInAisle: (name) => `${name} bekijken, volgend product in deze afdeling`,
  prevInAisle: (name) => `${name} bekijken, vorig product in deze afdeling`,
  otherProducts: 'Andere producten',
  sameAisle: 'Uit dezelfde afdeling',

  about: 'Over dit product',
  season: 'Seizoen',
  inBox: 'In de box',
  backToBox: 'Terug naar de box',
  bio: 'Biologisch',
  demo: 'Demonstratie',
  reviews: (n) => `${n} ${n === 1 ? 'beoordeling' : 'beoordelingen'}`,
  notFound: {
    title: 'Product niet gevonden',
    text: 'Dit product bestaat niet, of is niet verkrijgbaar in uw huidige land.',
    cta: 'Terug naar de markt',
  },
  notForPros: 'Dit product wordt voorlopig niet aan professionele afnemers aangeboden.',

  quantity: 'Aantal',
  total: 'Totaal',
  toComplete: 'Volgt nog',
  add: 'Toevoegen',
  addNamed: (name) => `${name} toevoegen`,
  addToCartNamed: (name) => `${name} toevoegen aan winkelmand`,
  addToCart: 'In winkelmand',
  added: 'Toegevoegd',
  addedToCart: (name) => `${name} toegevoegd aan uw winkelmand`,
  contains: (weight) => `Inhoud ${weight}`,
  pack: 'Verpakking',
  decrease: (label) => `Minder, ${label}`,
  increase: (label) => `Meer, ${label}`,

  formats: {
    title: 'Kies uw verpakking',
    available: (name) => `Verpakkingen beschikbaar voor ${name}`,
    initial: 'Los product',
    demoNote: 'Demonstratieverpakkingen en -prijzen, te vervangen door de gegevens uit de echte catalogus.',
  },

  seeProduct: (name) => `Productpagina van ${name} bekijken`,
  inSeasonTag: 'in het seizoen',
  rightNow: 'Nu verkrijgbaar',
  demoData: 'Demonstratiegegevens, te vervangen door de echte catalogus die de controletoren publiceert.',

  seasonStatus: {
    allYear: 'Het hele jaar verkrijgbaar',
    inSeason: 'Volop in het seizoen',
    out: 'Buiten het seizoen',
  },
};
