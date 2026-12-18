import type { Dict } from '../fr';

export const product: Dict['product'] = {
  favorites: 'Favoritos',
  addFavorite: 'Añadir a favoritos',
  removeFavorite: 'Quitar de favoritos',
  addFavoriteOf: (name) => `Añadir ${name} a favoritos`,
  removeFavoriteOf: (name) => `Quitar ${name} de favoritos`,
  favAdded: 'Añadido a sus favoritos',
  favRemoved: 'Quitado de sus favoritos',
  cartWithCount: (label, n) => `${label}, ${n} artículo${n === 1 ? '' : 's'}`,
  seeCart: 'Ver la cesta',
  seeRequest: 'Ver mi solicitud',

  nextProduct: 'Producto siguiente',
  prevProduct: 'Producto anterior',
  nextOf: (name) => `Producto siguiente: ${name}`,
  prevOf: (name) => `Producto anterior: ${name}`,
  nextInAisle: (name) => `Ver ${name}, siguiente producto de la sección`,
  prevInAisle: (name) => `Ver ${name}, producto anterior de la sección`,
  otherProducts: 'Otros productos',
  sameAisle: 'En la misma sección',

  about: 'Acerca del producto',
  season: 'Temporada',
  inBox: 'En la caja',
  backToBox: 'Volver a la caja',
  bio: 'Ecológico',
  demo: 'Demostración',
  reviews: (n) => (n === 1 ? '1 opinión' : `${n} opiniones`),
  notFound: {
    title: 'Producto no encontrado',
    text: 'Este producto no existe o no está disponible en su país actual.',
    cta: 'Volver al mercado',
  },
  notForPros: 'Este producto todavía no está disponible para profesionales.',

  quantity: 'Cantidad',
  total: 'Total',
  toComplete: 'Por confirmar',
  add: 'Añadir',
  addNamed: (name) => `Añadir ${name}`,
  addToCartNamed: (name) => `Añadir ${name} a la cesta`,
  addToCart: 'Añadir a la cesta',
  added: 'Añadido',
  addedToCart: (name) => `${name} añadido a la cesta`,
  contains: (weight) => `Contiene ${weight}`,
  pack: 'Envase',
  decrease: (label) => `Reducir, ${label}`,
  increase: (label) => `Aumentar, ${label}`,

  formats: {
    title: 'Elija su formato',
    available: (name) => `Formatos disponibles de ${name}`,
    initial: 'Producto a granel',
    demoNote: 'Formatos y precios de demostración, que se sustituirán por los del catálogo real.',
  },

  seeProduct: (name) => `Ver la ficha de ${name}`,
  inSeasonTag: 'de temporada',
  rightNow: 'Ahora mismo',
  demoData: 'Datos de demostración, que se sustituirán por el catálogo real publicado por la torre de control.',

  seasonStatus: {
    allYear: 'Disponible todo el año',
    inSeason: 'En plena temporada',
    out: 'Fuera de temporada',
  },
};
