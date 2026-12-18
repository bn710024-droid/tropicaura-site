import type { Dict } from '../fr';

export const misc: Dict['misc'] = {
  closeEsc: 'Schließen (Esc)',
  follow: 'Verfolgen',
  notifications: {
    title: 'Benachrichtigungen',
    unread: (n) => `Benachrichtigungen, ${n} ungelesen`,
    unreadDot: 'Ungelesen',
    empty: 'Nichts Neues. Die Etappen Ihrer Bestellungen, Angebote und neue Videos erscheinen hier.',
    kinds: { commande: 'Bestellung', offre: 'Angebot', video: 'Video', photo: 'Foto' },
    orderRef: (ref) => `Bestellung ${ref}`,
    requestRef: (ref) => `Anfrage ${ref}`,
  },
  country: {
    trigger: (name) => `Land: ${name}. Land ändern`,
    hint: 'Das Land bestimmt Produkte, Preise und Währung.',
    search: 'Land suchen',
    list: 'Länder',
    none: 'Kein Land gefunden.',
  },
  app: {
    phoneLead: 'Auf dem Smartphone öffnet sich TROPICAURA in der eigenen App.',
    openApp: 'App öffnen',
    myRequest: 'Meine Anfrage',
    myCart: 'Mein Warenkorb',
  },
  store: {
    moreProducts: (first, n) => `${first} + ${n} weitere`,
    productsCount: (n) => `${n} Produkte`,
  },
};
