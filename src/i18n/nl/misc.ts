import type { Dict } from '../fr';

export const misc: Dict['misc'] = {
  closeEsc: 'Sluiten (Esc)',
  follow: 'Volgen',
  notifications: {
    title: 'Meldingen',
    unread: (n) => `Meldingen, ${n} ongelezen`,
    unreadDot: 'Ongelezen',
    empty: 'Niets nieuws. De stappen van uw bestellingen, aanbiedingen en nieuwe video’s verschijnen hier.',
    kinds: { commande: 'Bestelling', offre: 'Aanbieding', video: 'Video', photo: 'Foto' },
    orderRef: (ref) => `Bestelling ${ref}`,
    requestRef: (ref) => `Aanvraag ${ref}`,
  },
  country: {
    trigger: (name) => `Land: ${name}. Ander land kiezen`,
    hint: 'Het land bepaalt de producten, prijzen en valuta.',
    search: 'Zoek een land',
    list: 'Landen',
    none: 'Geen land gevonden.',
  },
  app: {
    phoneLead: 'Op een telefoon opent TROPICAURA in de eigen app.',
    openApp: 'De app openen',
    myRequest: 'Mijn aanvraag',
    myCart: 'Mijn winkelmand',
  },
  store: {
    moreProducts: (first, n) => `${first} + ${n} ${n > 1 ? 'andere' : 'ander'}`,
    productsCount: (n) => `${n} producten`,
  },
};
