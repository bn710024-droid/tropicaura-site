import type { Dict } from '../fr';

export const cart: Dict['cart'] = {
  title: 'Il mio carrello',
  emptyTitle: 'Il Suo carrello è vuoto',
  emptyBody: 'Mango essiccato, polvere di baobab, fiori di ibisco: cominci da ciò che più La ispira.',
  emptyCta: 'Esplora il banco',
  summary: 'Riepilogo',
  subtotal: 'Subtotale',
  subtotalIn: (currency) => `Subtotale · ${currency}`,
  transportNext: 'Con o senza trasporto: sceglie al passaggio successivo.',
  order: 'Ordina',
  createToOrder: 'Crea il mio account per ordinare',
  removed: (name) => `${name} rimosso dal carrello`,
  undo: 'Annulla',
  dockCart: 'Il mio carrello',
  dockRequest: 'La mia richiesta',
  dockLabel: (label, n) => `${label}, ${n} ${n === 1 ? 'articolo' : 'articoli'}`,
  offers: (n) => `${n} ${n === 1 ? 'offerta' : 'offerte'}`,
  stepper: {
    remove: (qty) => `Rimuovi ${qty}`,
    decrease: (qty) => `Diminuisci la quantità, ${qty}`,
    increase: (qty) => `Aumenta la quantità, ${qty}`,
  },
  boxUnit: 'la box',
  friezeLabel: 'Monitoraggio dell’ordine',
};
