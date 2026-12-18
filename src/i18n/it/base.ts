import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'Indietro', continue: 'Continua', close: 'Chiudi', cancel: 'Annulla', save: 'Salva', send: 'Invia', edit: 'Modifica', remove: 'Rimuovi', seeAll: 'Vedi tutto', loading: 'Caricamento…', optional: 'Facoltativo.', search: 'Cerca', language: 'Lingua', chooseLanguage: 'Scegli la lingua',
  particuliers: 'Privati', professionnels: 'Professionisti', grossistesImportateurs: 'Grossisti e importatori', createAccount: 'Crea il mio account', priceOnRequest: 'Prezzo su richiesta', priceToComplete: 'Prezzo in arrivo',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA, home',
  switchToParticuliers: 'Passa all’area privati',
  switchToPros: 'Passa all’area grossisti e importatori',
  switchLabel: (current, other) => `${current} — passa all’area ${other}`,
  otherParticuliers: 'privati',
  otherPros: 'grossisti e importatori',
  sections: 'Sezioni del sito', market: 'Mercato', videos: 'Video', searchPlaceholder: 'Cerca', searchLabel: 'Cerca un frutto o un ortaggio', mainNav: 'Navigazione principale',
  favorites: 'Preferiti', orders: 'Ordini', proRequestsSent: 'Le mie richieste inviate', profile: 'Profilo',
};

export const auth: Dict['auth'] = {
  title: 'Crea il mio account',
  steps: { 1: 'Lei è', 2: 'I suoi dati', 3: 'Modalità di accesso', 4: 'Passaparola' },
  stepOf: (step, total) => `Passo ${step} di ${total}`,
  progress: (step, total, title) => `Passo ${step} di ${total}: ${title}`,
  accountType: 'Tipo di account',
  particulier: 'Privato', particulierDetail: 'Prodotti essiccati e trasformati, consegnati a casa sua.',
  pro: 'Professionista', proDetail: 'Grossista o importatore: volumi, EXW o FOB, aereo o nave.',
  activity: 'La sua attività', grossiste: 'Grossista', importateur: 'Importatore',
  name: 'Il suo nome', company: 'Azienda', phone: 'Telefono', whatsapp: 'WhatsApp', whatsappHint: 'Le scriveremo a questo numero.',
  email: 'E-mail', emailPlaceholder: 'nome@esempio.com', country: 'Paese', countryHint: 'Determina i prodotti, i prezzi e la valuta visualizzati.', chooseCountry: 'Scegli un paese',
  language: 'Lingua', languageHint: 'Tutto il sito e i nostri messaggi appaiono in questa lingua. Può cambiarla in qualsiasi momento.',
  loginIntro: 'Come ritroverà il suo account? Nessun SMS a pagamento: l’accesso avviene con il suo numero o la sua e-mail.',
  loginChoice: 'Modalità di accesso', loginPhone: 'Numero di telefono', loginPhoneDetail: (phone) => `Il suo account viene ritrovato con il ${phone}.`,
  loginEmail: 'Indirizzo e-mail', loginEmailDetail: 'Con la sua e-mail — nessun costo di SMS.', yourEmail: 'La sua e-mail',
  shareIntro: 'Ultimo passo, facoltativo: faccia conoscere Tropicaura ai suoi cari su WhatsApp — gratis.',
  shareButton: 'Condividi su WhatsApp',
  shareText: (url) => `Scopri Tropicaura: frutta e verdura del Senegal, fresche, essiccate e trasformate. ${url}`,
  create: 'Crea il mio account',
  errors: {
    name: 'Indichi il suo nome.', company: 'Indichi il nome della sua azienda.',
    phone: 'Indichi un numero con il prefisso del paese, per esempio +221 77 123 45 67.',
    country: 'Scelga il suo paese: offerte e prodotti dipendono da esso.',
    email: 'Questo indirizzo sembra incompleto. Lo corregga o lasci il campo vuoto.',
    whatsapp: 'Indichi il suo numero WhatsApp con il prefisso del paese: le scriveremo lì.',
    loginEmail: 'Indichi un indirizzo e-mail valido per questa modalità di accesso.',
  },
};
