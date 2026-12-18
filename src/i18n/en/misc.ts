import type { Dict } from '../fr';

export const misc: Dict['misc'] = {
  closeEsc: 'Close (Esc)',
  follow: 'Track',
  notifications: {
    title: 'Notifications',
    unread: (n) => `Notifications, ${n} unread`,
    unreadDot: 'Unread',
    empty: 'Nothing new. Updates on your orders, offers and new videos will arrive here.',
    kinds: { commande: 'Order', offre: 'Offer', video: 'Video', photo: 'Photo' },
    orderRef: (ref) => `Order ${ref}`,
    requestRef: (ref) => `Request ${ref}`,
  },
  country: {
    trigger: (name) => `Country: ${name}. Change country`,
    hint: 'Your country sets the products, prices and currency.',
    search: 'Search for a country',
    list: 'Countries',
    none: 'No country matches.',
  },
  app: {
    phoneLead: 'On a phone, TROPICAURA opens in its app.',
    openApp: 'Open the app',
    myRequest: 'My request',
    myCart: 'My basket',
  },
  store: {
    moreProducts: (first, n) => `${first} + ${n} more`,
    productsCount: (n) => `${n} products`,
  },
};
