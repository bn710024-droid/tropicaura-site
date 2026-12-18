import type { Dict } from '../fr';

export const promo: Dict['promo'] = {
  endedTitle: 'Offerta terminata',
  endedLead: 'Sono tornati i prezzi normali. Arriveranno altre offerte: tenga d’occhio il mercato.',
  backToMarket: 'Torna al mercato',
  giftNote: 'Un omaggio per ordine, allegato al Suo pacco.',
  promosExcluded: 'I prodotti già scontati non contano.',
  productsOnOffer: 'I prodotti in offerta',
  productsThatCount: 'I prodotti che contano',
  products: (n) => `${n} ${n === 1 ? 'prodotto' : 'prodotti'}`,
  limitedOffer: 'Offerta a tempo limitato',
  left: (time) => `Ancora ${time}`,
  ownPrice: 'Prezzo in promozione',
  now: 'In questo momento',
  box: {
    endedTitle: 'Box terminata',
    endedLead: 'Questa box non è più disponibile. Ne arriveranno altre: tenga d’occhio il mercato.',
    inTheBox: 'Nella box',
    whole: 'La box completa',
    order: 'Ordina',
    deliveryNext: 'La consegna si sceglie al passaggio successivo.',
  },
};
