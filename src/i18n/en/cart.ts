import type { Dict } from '../fr';

export const cart: Dict['cart'] = {
  title: 'My basket',
  emptyTitle: 'Your basket is empty',
  emptyBody: 'Dried mango, baobab powder, hibiscus flowers: start with whatever tempts you.',
  emptyCta: 'Browse the stall',
  summary: 'Summary',
  subtotal: 'Subtotal',
  subtotalIn: (currency) => `Subtotal · ${currency}`,
  transportNext: 'With or without delivery: you choose at the next step.',
  order: 'Place order',
  createToOrder: 'Create my account to order',
  removed: (name) => `${name} removed from your basket`,
  undo: 'Undo',
  dockCart: 'My basket',
  dockRequest: 'My request',
  dockLabel: (label, n) => `${label}, ${n} item${n === 1 ? '' : 's'}`,
  offers: (n) => `${n} offer${n === 1 ? '' : 's'}`,
  stepper: {
    remove: (qty) => `Remove ${qty}`,
    decrease: (qty) => `Decrease quantity, ${qty}`,
    increase: (qty) => `Increase quantity, ${qty}`,
  },
  boxUnit: 'per box',
  friezeLabel: 'Order tracking',
};
