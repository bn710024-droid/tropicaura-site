import type { Dict } from '../fr';

export const promo: Dict['promo'] = {
  endedTitle: 'Offer ended',
  endedLead: 'Regular prices are back. More offers are on the way: keep an eye on the market.',
  backToMarket: 'Back to the market',
  giftNote: 'One gift per order, packed with your parcel.',
  promosExcluded: 'Products already on discount do not count.',
  productsOnOffer: 'Products on offer',
  productsThatCount: 'Products that count',
  products: (n) => `${n} product${n === 1 ? '' : 's'}`,
  limitedOffer: 'Limited-time offer',
  left: (time) => `${time} left`,
  ownPrice: 'Promotional price',
  now: 'Right now',
  box: {
    endedTitle: 'Box no longer available',
    endedLead: 'This box is no longer on offer. More are on the way: keep an eye on the market.',
    inTheBox: 'In the box',
    whole: 'The complete box',
    order: 'Place order',
    deliveryNext: 'Delivery chosen at the next step.',
  },
};
