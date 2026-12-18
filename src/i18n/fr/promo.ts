/** Partie « promo » du dictionnaire (référence française) : pages d'une promotion et d'une box, pastilles d'offre. */
export const promo = {
  endedTitle: 'Offre terminée',
  endedLead: 'Les prix normaux sont revenus. D’autres offres arrivent : gardez un œil sur le marché.',
  backToMarket: 'Retour au marché',
  giftNote: 'Un cadeau par commande, joint à votre colis.',
  promosExcluded: 'Les produits déjà en remise ne comptent pas.',
  productsOnOffer: 'Les produits en offre',
  productsThatCount: 'Les produits qui comptent',
  products: (n: number) => `${n} produit${n > 1 ? 's' : ''}`,
  limitedOffer: 'Offre à durée limitée',
  left: (time: string) => `Encore ${time}`,
  ownPrice: 'Prix en promotion',
  now: 'En ce moment',
  box: {
    endedTitle: 'Box terminée',
    endedLead: 'Cette box n’est plus proposée. D’autres arrivent : gardez un œil sur le marché.',
    inTheBox: 'Dans la box',
    whole: 'La box complète',
    order: 'Commander',
    deliveryNext: 'Livraison choisie à l’étape suivante.',
  },
};
