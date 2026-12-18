import type { Dict } from '../fr';

export const cart: Dict['cart'] = {
  title: 'Mi cesta',
  emptyTitle: 'Su cesta está vacía',
  emptyBody: 'Mango deshidratado, polvo de baobab, flores de hibisco: empiece por lo que más le apetezca.',
  emptyCta: 'Recorrer el puesto',
  summary: 'Resumen',
  subtotal: 'Subtotal',
  subtotalIn: (currency) => `Subtotal · ${currency}`,
  transportNext: 'Con o sin transporte: lo elige en el siguiente paso.',
  order: 'Hacer el pedido',
  createToOrder: 'Crear mi cuenta para hacer el pedido',
  removed: (name) => `${name} eliminado de la cesta`,
  undo: 'Deshacer',
  dockCart: 'Mi cesta',
  dockRequest: 'Mi solicitud',
  dockLabel: (label, n) => `${label}, ${n} artículo${n === 1 ? '' : 's'}`,
  offers: (n) => `${n} oferta${n === 1 ? '' : 's'}`,
  stepper: {
    remove: (qty) => `Eliminar ${qty}`,
    decrease: (qty) => `Reducir la cantidad, ${qty}`,
    increase: (qty) => `Aumentar la cantidad, ${qty}`,
  },
  boxUnit: 'la caja',
  friezeLabel: 'Seguimiento del pedido',
};
