import type { Dict } from '../fr';

export const cart: Dict['cart'] = {
  title: 'Mein Warenkorb',
  emptyTitle: 'Ihr Warenkorb ist leer',
  emptyBody: 'Getrocknete Mango, Baobabpulver, Hibiskusblüten: Beginnen Sie mit dem, worauf Sie Lust haben.',
  emptyCta: 'Zum Marktstand',
  summary: 'Übersicht',
  subtotal: 'Zwischensumme',
  subtotalIn: (currency) => `Zwischensumme · ${currency}`,
  transportNext: 'Mit oder ohne Versand: Das wählen Sie im nächsten Schritt.',
  order: 'Bestellen',
  createToOrder: 'Konto erstellen und bestellen',
  removed: (name) => `${name} aus dem Warenkorb entfernt`,
  undo: 'Rückgängig',
  dockCart: 'Mein Warenkorb',
  dockRequest: 'Meine Anfrage',
  dockLabel: (label, n) => `${label}, ${n} Artikel`,
  offers: (n) => `${n} ${n === 1 ? 'Angebot' : 'Angebote'}`,
  stepper: {
    remove: (qty) => `${qty} entfernen`,
    decrease: (qty) => `Menge verringern, ${qty}`,
    increase: (qty) => `Menge erhöhen, ${qty}`,
  },
  boxUnit: 'pro Box',
  friezeLabel: 'Sendungsverfolgung',
};
