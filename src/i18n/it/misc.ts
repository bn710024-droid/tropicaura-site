import type { Dict } from '../fr';

export const misc: Dict['misc'] = {
  closeEsc: 'Chiudi (Esc)',
  follow: 'Segui',
  notifications: {
    title: 'Notifiche',
    unread: (n) => (n === 1 ? 'Notifiche, 1 non letta' : `Notifiche, ${n} non lette`),
    unreadDot: 'Non letta',
    empty: 'Nessuna novità. Qui arriveranno gli aggiornamenti dei Suoi ordini, le offerte e i nuovi video.',
    kinds: { commande: 'Ordine', offre: 'Offerta', video: 'Video', photo: 'Foto' },
    orderRef: (ref) => `Ordine ${ref}`,
    requestRef: (ref) => `Richiesta ${ref}`,
  },
  country: {
    trigger: (name) => `Paese: ${name}. Cambia Paese`,
    hint: 'Il Paese determina i prodotti, i prezzi e la valuta.',
    search: 'Cerca un Paese',
    list: 'Paesi',
    none: 'Nessun Paese corrisponde.',
  },
  app: {
    phoneLead: 'Su smartphone, TROPICAURA si apre nella sua app.',
    openApp: 'Apri l’app',
    myRequest: 'La mia richiesta',
    myCart: 'Il mio carrello',
  },
  store: {
    moreProducts: (first, n) => (n === 1 ? `${first} + 1 altro` : `${first} + altri ${n}`),
    productsCount: (n) => `${n} prodotti`,
  },
};
