/** Partie « misc » du dictionnaire (référence française) : notifications, pays, cadre des pages, messages communs. */
export const misc = {
  closeEsc: 'Fermer (Échap)',
  follow: 'Suivre',
  notifications: {
    title: 'Notifications',
    unread: (n: number) => `Notifications, ${n} non lue${n > 1 ? 's' : ''}`,
    unreadDot: 'Non lu',
    empty: 'Rien de nouveau. Les étapes de vos commandes, les offres et les nouvelles vidéos arriveront ici.',
    kinds: { commande: 'Commande', offre: 'Offre', video: 'Vidéo', photo: 'Photo' },
    orderRef: (ref: string) => `Commande ${ref}`,
    requestRef: (ref: string) => `Demande ${ref}`,
  },
  country: {
    trigger: (name: string) => `Pays : ${name}. Changer de pays`,
    hint: 'Le pays décide des produits, des prix et de la devise.',
    search: 'Chercher un pays',
    list: 'Pays',
    none: 'Aucun pays ne correspond.',
  },
  app: {
    phoneLead: 'Sur téléphone, TROPICAURA s’ouvre dans son application.',
    openApp: 'Ouvrir l’application',
    myRequest: 'Ma demande',
    myCart: 'Mon panier',
  },
  store: {
    moreProducts: (first: string, n: number) => `${first} + ${n} autre${n > 1 ? 's' : ''}`,
    productsCount: (n: number) => `${n} produits`,
  },
};
