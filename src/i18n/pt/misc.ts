import type { Dict } from '../fr';

export const misc: Dict['misc'] = {
  closeEsc: 'Fechar (Esc)',
  follow: 'Acompanhar',
  notifications: {
    title: 'Notificações',
    unread: (n) => `Notificações, ${n} por ler`,
    unreadDot: 'Por ler',
    empty: 'Nada de novo. As etapas das suas encomendas, as ofertas e os novos vídeos chegarão aqui.',
    kinds: { commande: 'Encomenda', offre: 'Oferta', video: 'Vídeo', photo: 'Fotografia' },
    orderRef: (ref) => `Encomenda ${ref}`,
    requestRef: (ref) => `Pedido de cotação ${ref}`,
  },
  country: {
    trigger: (name) => `País: ${name}. Mudar de país`,
    hint: 'O país define os produtos, os preços e a moeda.',
    search: 'Procurar um país',
    list: 'Países',
    none: 'Nenhum país corresponde.',
  },
  app: {
    phoneLead: 'No telemóvel, a TROPICAURA abre na sua aplicação.',
    openApp: 'Abrir a aplicação',
    myRequest: 'O meu pedido de cotação',
    myCart: 'O meu cesto',
  },
  store: {
    moreProducts: (first, n) => `${first} + ${n} ${n > 1 ? 'outros' : 'outro'}`,
    productsCount: (n) => `${n} produtos`,
  },
};
