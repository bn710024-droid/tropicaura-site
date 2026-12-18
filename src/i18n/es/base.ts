import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'Volver', continue: 'Continuar', close: 'Cerrar', cancel: 'Cancelar', save: 'Guardar', send: 'Enviar', edit: 'Modificar', remove: 'Quitar', seeAll: 'Ver todo', loading: 'Cargando…', optional: 'Opcional.', search: 'Buscar', language: 'Idioma', chooseLanguage: 'Elegir idioma',
  particuliers: 'Particulares', professionnels: 'Profesionales', grossistesImportateurs: 'Mayoristas e importadores', createAccount: 'Crear mi cuenta', priceOnRequest: 'Precio a consultar', priceToComplete: 'Precio próximamente',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA, inicio',
  switchToParticuliers: 'Ir al espacio de particulares',
  switchToPros: 'Ir al espacio de mayoristas e importadores',
  switchLabel: (current, other) => `${current} — ir al espacio de ${other}`,
  otherParticuliers: 'particulares',
  otherPros: 'mayoristas e importadores',
  sections: 'Secciones del sitio', market: 'Mercado', videos: 'Vídeos', searchPlaceholder: 'Buscar', searchLabel: 'Buscar una fruta o una verdura', mainNav: 'Navegación principal',
  favorites: 'Favoritos', orders: 'Pedidos', proRequestsSent: 'Mis solicitudes enviadas', profile: 'Perfil',
};

export const auth: Dict['auth'] = {
  title: 'Crear mi cuenta',
  steps: { 1: 'Usted es', 2: 'Sus datos', 3: 'Modo de acceso', 4: 'Recomendación' },
  stepOf: (step, total) => `Paso ${step} de ${total}`,
  progress: (step, total, title) => `Paso ${step} de ${total}: ${title}`,
  accountType: 'Tipo de cuenta',
  particulier: 'Particular', particulierDetail: 'Productos secos y transformados, entregados en su casa.',
  pro: 'Profesional', proDetail: 'Mayorista o importador: volúmenes, EXW o FOB, avión o barco.',
  activity: 'Su actividad', grossiste: 'Mayorista', importateur: 'Importador',
  name: 'Su nombre', company: 'Empresa', phone: 'Teléfono', whatsapp: 'WhatsApp', whatsappHint: 'Le escribiremos a este número.',
  email: 'Correo electrónico', emailPlaceholder: 'nombre@ejemplo.com', country: 'País', countryHint: 'Define los productos, los precios y la moneda que verá.', chooseCountry: 'Elegir un país',
  language: 'Idioma', languageHint: 'Todo el sitio y nuestros mensajes aparecen en este idioma. Puede cambiarlo en cualquier momento.',
  loginIntro: '¿Cómo volverá a encontrar su cuenta? Sin SMS de pago: el acceso se hace con su número o su correo.',
  loginChoice: 'Modo de acceso', loginPhone: 'Número de teléfono', loginPhoneDetail: (phone) => `Su cuenta se encuentra con el ${phone}.`,
  loginEmail: 'Correo electrónico', loginEmailDetail: 'Con su correo — sin coste de SMS.', yourEmail: 'Su correo electrónico',
  shareIntro: 'Último paso, opcional: dé a conocer Tropicaura a sus allegados por WhatsApp — gratis.',
  shareButton: 'Compartir por WhatsApp',
  shareText: (url) => `Descubre Tropicaura: frutas y verduras de Senegal, frescas, secas y transformadas. ${url}`,
  create: 'Crear mi cuenta',
  errors: {
    name: 'Indique su nombre.', company: 'Indique el nombre de su empresa.',
    phone: 'Indique un número con el prefijo del país, por ejemplo +221 77 123 45 67.',
    country: 'Elija su país: las ofertas y los productos dependen de él.',
    email: 'Esta dirección parece incompleta. Corríjala o deje el campo vacío.',
    whatsapp: 'Indique su número de WhatsApp con el prefijo del país: ahí le escribiremos.',
    loginEmail: 'Indique un correo electrónico válido para este modo de acceso.',
  },
};
