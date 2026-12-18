import type { Dict } from '../fr';

export const product: Dict['product'] = {
  favorites: 'Favoriten',
  addFavorite: 'Zu den Favoriten hinzufügen',
  removeFavorite: 'Aus den Favoriten entfernen',
  addFavoriteOf: (name) => `${name} zu den Favoriten hinzufügen`,
  removeFavoriteOf: (name) => `${name} aus den Favoriten entfernen`,
  favAdded: 'Zu Ihren Favoriten hinzugefügt',
  favRemoved: 'Aus Ihren Favoriten entfernt',
  cartWithCount: (label, n) => `${label}, ${n} Artikel`,
  seeCart: 'Warenkorb ansehen',
  seeRequest: 'Meine Anfrage ansehen',

  nextProduct: 'Nächstes Produkt',
  prevProduct: 'Vorheriges Produkt',
  nextOf: (name) => `Nächstes Produkt: ${name}`,
  prevOf: (name) => `Vorheriges Produkt: ${name}`,
  nextInAisle: (name) => `${name} ansehen, nächstes Produkt dieser Abteilung`,
  prevInAisle: (name) => `${name} ansehen, vorheriges Produkt dieser Abteilung`,
  otherProducts: 'Weitere Produkte',
  sameAisle: 'Aus derselben Abteilung',

  about: 'Über das Produkt',
  season: 'Saison',
  inBox: 'In der Box',
  backToBox: 'Zurück zur Box',
  bio: 'Bio',
  demo: 'Demo',
  reviews: (n) => `${n} ${n === 1 ? 'Bewertung' : 'Bewertungen'}`,
  notFound: {
    title: 'Produkt nicht gefunden',
    text: 'Dieses Produkt gibt es nicht, oder es ist in Ihrem aktuellen Land nicht erhältlich.',
    cta: 'Zurück zum Markt',
  },
  notForPros: 'Dieses Produkt wird Geschäftskunden derzeit noch nicht angeboten.',

  quantity: 'Menge',
  total: 'Gesamt',
  toComplete: 'Folgt',
  add: 'Hinzufügen',
  addNamed: (name) => `${name} hinzufügen`,
  addToCartNamed: (name) => `${name} in den Warenkorb legen`,
  addToCart: 'In den Warenkorb',
  added: 'Hinzugefügt',
  addedToCart: (name) => `${name} wurde in den Warenkorb gelegt`,
  contains: (weight) => `Inhalt: ${weight}`,
  pack: 'Verpackung',
  decrease: (label) => `Weniger, ${label}`,
  increase: (label) => `Mehr, ${label}`,

  formats: {
    title: 'Wählen Sie Ihre Verpackung',
    available: (name) => `Verfügbare Verpackungen für ${name}`,
    initial: 'Lose Ware',
    demoNote: 'Demo-Verpackungen und -Preise, die durch die Daten des echten Katalogs ersetzt werden.',
  },

  seeProduct: (name) => `Produktseite von ${name} ansehen`,
  inSeasonTag: 'Saisonware',
  rightNow: 'Gerade jetzt',
  demoData: 'Demodaten, die durch den echten Katalog des Kontrollturms ersetzt werden.',

  seasonStatus: {
    allYear: 'Das ganze Jahr erhältlich',
    inSeason: 'Hochsaison',
    out: 'Außerhalb der Saison',
  },
};
