import type { Dict } from '../fr';

export const product: Dict['product'] = {
  favorites: 'Favoritos',
  addFavorite: 'Adicionar aos favoritos',
  removeFavorite: 'Retirar dos favoritos',
  addFavoriteOf: (name) => `Adicionar ${name} aos favoritos`,
  removeFavoriteOf: (name) => `Retirar ${name} dos favoritos`,
  favAdded: 'Adicionado aos seus favoritos',
  favRemoved: 'Retirado dos seus favoritos',
  cartWithCount: (label, n) => `${label}, ${n} ${n === 1 ? 'artigo' : 'artigos'}`,
  seeCart: 'Ver o cesto',
  seeRequest: 'Ver o meu pedido de cotação',

  nextProduct: 'Produto seguinte',
  prevProduct: 'Produto anterior',
  nextOf: (name) => `Produto seguinte: ${name}`,
  prevOf: (name) => `Produto anterior: ${name}`,
  nextInAisle: (name) => `Ver ${name}, produto seguinte da secção`,
  prevInAisle: (name) => `Ver ${name}, produto anterior da secção`,
  otherProducts: 'Outros produtos',
  sameAisle: 'Na mesma secção',

  about: 'Sobre o produto',
  season: 'Época',
  inBox: 'Na caixa',
  backToBox: 'Voltar à caixa',
  bio: 'Biológico',
  demo: 'Demonstração',
  reviews: (n) => `${n} ${n === 1 ? 'avaliação' : 'avaliações'}`,
  notFound: {
    title: 'Produto não encontrado',
    text: 'Este produto não existe ou não está disponível no seu país atual.',
    cta: 'Voltar ao mercado',
  },
  notForPros: 'Este produto ainda não está disponível para profissionais.',

  quantity: 'Quantidade',
  total: 'Total',
  toComplete: 'A definir',
  add: 'Adicionar',
  addNamed: (name) => `Adicionar ${name}`,
  addToCartNamed: (name) => `Adicionar ${name} ao cesto`,
  addToCart: 'Adicionar ao cesto',
  added: 'Adicionado',
  addedToCart: (name) => `${name} adicionado ao cesto`,
  contains: (weight) => `Contém ${weight}`,
  pack: 'Embalagem',
  decrease: (label) => `Diminuir, ${label}`,
  increase: (label) => `Aumentar, ${label}`,

  formats: {
    title: 'Escolha o seu formato',
    available: (name) => `Formatos disponíveis para ${name}`,
    initial: 'Produto a granel',
    demoNote: 'Formatos e preços de demonstração, a substituir pelos dados do catálogo real.',
  },

  seeProduct: (name) => `Ver a ficha de ${name}`,
  inSeasonTag: 'da época',
  rightNow: 'Neste momento',
  demoData: 'Dados de demonstração, a substituir pelo catálogo real publicado pela torre de controlo.',

  seasonStatus: {
    allYear: 'Disponível todo o ano',
    inSeason: 'Em plena época',
    out: 'Fora de época',
  },
};
