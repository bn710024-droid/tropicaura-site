import type { Dict } from '../fr';

export const misc: Dict['misc'] = {
  closeEsc: 'Cerrar (Esc)',
  follow: 'Seguir',
  notifications: {
    title: 'Notificaciones',
    unread: (n) => `Notificaciones, ${n} sin leer`,
    unreadDot: 'Sin leer',
    empty: 'Nada nuevo. Aquí recibirá las etapas de sus pedidos, las ofertas y los nuevos vídeos.',
    kinds: { commande: 'Pedido', offre: 'Oferta', video: 'Vídeo', photo: 'Foto' },
    orderRef: (ref) => `Pedido ${ref}`,
    requestRef: (ref) => `Solicitud ${ref}`,
  },
  country: {
    trigger: (name) => `País: ${name}. Cambiar de país`,
    hint: 'El país determina los productos, los precios y la moneda.',
    search: 'Buscar un país',
    list: 'Países',
    none: 'Ningún país coincide.',
  },
  app: {
    phoneLead: 'En el móvil, TROPICAURA se abre en su aplicación.',
    openApp: 'Abrir la aplicación',
    myRequest: 'Mi solicitud',
    myCart: 'Mi cesta',
  },
  store: {
    moreProducts: (first, n) => `${first} + ${n} más`,
    productsCount: (n) => `${n} productos`,
  },
};
