import type { Dict } from '../fr';

export const promo: Dict['promo'] = {
  endedTitle: 'Angebot beendet',
  endedLead: 'Die regulären Preise gelten wieder. Weitere Angebote folgen: Behalten Sie den Markt im Blick.',
  backToMarket: 'Zurück zum Markt',
  giftNote: 'Ein Geschenk pro Bestellung, Ihrem Paket beigelegt.',
  promosExcluded: 'Bereits reduzierte Produkte zählen nicht.',
  productsOnOffer: 'Produkte im Angebot',
  productsThatCount: 'Produkte, die zählen',
  products: (n) => `${n} ${n === 1 ? 'Produkt' : 'Produkte'}`,
  limitedOffer: 'Zeitlich begrenztes Angebot',
  left: (time) => `Noch ${time}`,
  ownPrice: 'Aktionspreis',
  now: 'Gerade jetzt',
  box: {
    endedTitle: 'Box nicht mehr verfügbar',
    endedLead: 'Diese Box wird nicht mehr angeboten. Weitere folgen: Behalten Sie den Markt im Blick.',
    inTheBox: 'In der Box',
    whole: 'Die komplette Box',
    order: 'Bestellen',
    deliveryNext: 'Die Lieferart wählen Sie im nächsten Schritt.',
  },
};
