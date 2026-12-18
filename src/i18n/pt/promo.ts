import type { Dict } from '../fr';

export const promo: Dict['promo'] = {
  endedTitle: 'Oferta terminada',
  endedLead: 'Os preços habituais estão de volta. Há mais ofertas a caminho: fique atento ao mercado.',
  backToMarket: 'Voltar ao mercado',
  giftNote: 'Uma oferta por encomenda, incluída na sua embalagem.',
  promosExcluded: 'Os produtos já com desconto não contam.',
  productsOnOffer: 'Os produtos em promoção',
  productsThatCount: 'Os produtos que contam',
  products: (n) => `${n} ${n === 1 ? 'produto' : 'produtos'}`,
  limitedOffer: 'Oferta por tempo limitado',
  left: (time) => `Faltam ${time}`,
  ownPrice: 'Preço promocional',
  now: 'Neste momento',
  box: {
    endedTitle: 'Caixa terminada',
    endedLead: 'Esta caixa já não está disponível. Há outras a caminho: fique atento ao mercado.',
    inTheBox: 'Na caixa',
    whole: 'A caixa completa',
    order: 'Encomendar',
    deliveryNext: 'A entrega escolhe-se no passo seguinte.',
  },
};
