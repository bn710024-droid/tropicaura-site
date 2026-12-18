import type { Dict } from '../fr';

export const cart: Dict['cart'] = {
  title: 'Mijn winkelmand',
  emptyTitle: 'Uw winkelmand is leeg',
  emptyBody: 'Gedroogde mango, baobabpoeder, hibiscusbloemen: begin met waar u zin in heeft.',
  emptyCta: 'Bekijk de kraam',
  summary: 'Overzicht',
  subtotal: 'Subtotaal',
  subtotalIn: (currency) => `Subtotaal · ${currency}`,
  transportNext: 'Met of zonder vervoer: dat kiest u bij de volgende stap.',
  order: 'Bestellen',
  createToOrder: 'Account aanmaken om te bestellen',
  removed: (name) => `${name} verwijderd uit uw winkelmand`,
  undo: 'Ongedaan maken',
  dockCart: 'Mijn winkelmand',
  dockRequest: 'Mijn aanvraag',
  dockLabel: (label, n) => `${label}, ${n} ${n === 1 ? 'artikel' : 'artikelen'}`,
  offers: (n) => `${n} ${n === 1 ? 'aanbod' : 'aanbiedingen'}`,
  stepper: {
    remove: (qty) => `${qty} verwijderen`,
    decrease: (qty) => `Aantal verlagen, ${qty}`,
    increase: (qty) => `Aantal verhogen, ${qty}`,
  },
  boxUnit: 'per box',
  friezeLabel: 'Bestelling volgen',
};
