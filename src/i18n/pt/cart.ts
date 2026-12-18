import type { Dict } from '../fr';

export const cart: Dict['cart'] = {
  title: 'O meu cesto',
  emptyTitle: 'O seu cesto está vazio',
  emptyBody: 'Manga desidratada, pó de baobá, flores de hibisco: comece pelo que mais lhe apetecer.',
  emptyCta: 'Percorrer a banca',
  summary: 'Resumo',
  subtotal: 'Subtotal',
  subtotalIn: (currency) => `Subtotal · ${currency}`,
  transportNext: 'Com ou sem transporte: escolhe no passo seguinte.',
  order: 'Encomendar',
  createToOrder: 'Criar a minha conta para encomendar',
  removed: (name) => `${name} retirado do cesto`,
  undo: 'Anular',
  dockCart: 'O meu cesto',
  dockRequest: 'O meu pedido de cotação',
  dockLabel: (label, n) => `${label}, ${n} ${n === 1 ? 'artigo' : 'artigos'}`,
  offers: (n) => `${n} ${n === 1 ? 'oferta' : 'ofertas'}`,
  stepper: {
    remove: (qty) => `Retirar ${qty}`,
    decrease: (qty) => `Diminuir a quantidade, ${qty}`,
    increase: (qty) => `Aumentar a quantidade, ${qty}`,
  },
  boxUnit: 'a caixa',
  friezeLabel: 'Acompanhamento da encomenda',
};
