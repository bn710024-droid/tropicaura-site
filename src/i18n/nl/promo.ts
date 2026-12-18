import type { Dict } from '../fr';

export const promo: Dict['promo'] = {
  endedTitle: 'Aanbieding afgelopen',
  endedLead: 'De gewone prijzen zijn terug. Er komen nieuwe aanbiedingen aan: houd de markt in de gaten.',
  backToMarket: 'Terug naar de markt',
  giftNote: 'Eén cadeau per bestelling, bij uw pakket gevoegd.',
  promosExcluded: 'Producten die al in de aanbieding zijn, tellen niet mee.',
  productsOnOffer: 'Producten in de aanbieding',
  productsThatCount: 'Producten die meetellen',
  products: (n) => `${n} ${n === 1 ? 'product' : 'producten'}`,
  limitedOffer: 'Tijdelijke aanbieding',
  left: (time) => `Nog ${time}`,
  ownPrice: 'Actieprijs',
  now: 'Nu',
  box: {
    endedTitle: 'Box afgelopen',
    endedLead: 'Deze box wordt niet meer aangeboden. Er komen nieuwe aan: houd de markt in de gaten.',
    inTheBox: 'In de box',
    whole: 'De volledige box',
    order: 'Bestellen',
    deliveryNext: 'De levering kiest u bij de volgende stap.',
  },
};
