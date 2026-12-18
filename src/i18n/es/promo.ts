import type { Dict } from '../fr';

export const promo: Dict['promo'] = {
  endedTitle: 'Oferta finalizada',
  endedLead: 'Vuelven los precios habituales. Llegarán más ofertas: no pierda de vista el mercado.',
  backToMarket: 'Volver al mercado',
  giftNote: 'Un regalo por pedido, incluido en su paquete.',
  promosExcluded: 'Los productos ya rebajados no cuentan.',
  productsOnOffer: 'Productos en oferta',
  productsThatCount: 'Productos que cuentan',
  products: (n) => `${n} producto${n === 1 ? '' : 's'}`,
  limitedOffer: 'Oferta por tiempo limitado',
  left: (time) => `Quedan ${time}`,
  ownPrice: 'Precio de promoción',
  now: 'Ahora mismo',
  box: {
    endedTitle: 'Caja finalizada',
    endedLead: 'Esta caja ya no está disponible. Llegarán otras: no pierda de vista el mercado.',
    inTheBox: 'En la caja',
    whole: 'La caja completa',
    order: 'Hacer el pedido',
    deliveryNext: 'La entrega se elige en el siguiente paso.',
  },
};
