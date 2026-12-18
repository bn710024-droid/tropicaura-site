/** Partie « cart » du dictionnaire (référence française) : panier, barre du bas, rideau, compteur de quantité. */
export const cart = {
  title: 'Mon panier',
  emptyTitle: 'Votre panier est vide',
  emptyBody: 'Mangue séchée, poudre de baobab, fleurs d’hibiscus : commencez par ce qui vous fait envie.',
  emptyCta: 'Parcourir l’étal',
  summary: 'Récapitulatif',
  subtotal: 'Sous-total',
  subtotalIn: (currency: string) => `Sous-total · ${currency}`,
  transportNext: 'Avec ou sans transport : vous choisissez à l’étape suivante.',
  order: 'Commander',
  createToOrder: 'Créer mon compte pour commander',
  removed: (name: string) => `${name} retiré du panier`,
  undo: 'Annuler',
  /** Barre du bas et panier du haut de la fiche. */
  dockCart: 'Mon panier',
  dockRequest: 'Ma demande',
  dockLabel: (label: string, n: number) => `${label}, ${n} article${n > 1 ? 's' : ''}`,
  offers: (n: number) => `${n} offre${n > 1 ? 's' : ''}`,
  stepper: {
    remove: (qty: string) => `Retirer ${qty}`,
    decrease: (qty: string) => `Diminuer la quantité, ${qty}`,
    increase: (qty: string) => `Augmenter la quantité, ${qty}`,
  },
  /** Prix d'une box, à l'unité. */
  boxUnit: 'la box',
  friezeLabel: 'Suivi de la commande',
};
