import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'Zurück', continue: 'Weiter', close: 'Schließen', cancel: 'Abbrechen', save: 'Speichern', send: 'Senden', edit: 'Ändern', remove: 'Entfernen', seeAll: 'Alle ansehen', loading: 'Wird geladen…', optional: 'Optional.', search: 'Suchen', language: 'Sprache', chooseLanguage: 'Sprache wählen',
  particuliers: 'Privatkunden', professionnels: 'Geschäftskunden', grossistesImportateurs: 'Großhändler und Importeure', createAccount: 'Mein Konto erstellen', priceOnRequest: 'Preis auf Anfrage', priceToComplete: 'Preis folgt',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA, Startseite',
  switchToParticuliers: 'Zum Bereich für Privatkunden',
  switchToPros: 'Zum Bereich für Großhändler und Importeure',
  switchLabel: (current, other) => `${current} — zum Bereich für ${other}`,
  otherParticuliers: 'Privatkunden',
  otherPros: 'Großhändler und Importeure',
  sections: 'Bereiche der Website', market: 'Markt', videos: 'Videos', searchPlaceholder: 'Suchen', searchLabel: 'Obst oder Gemüse suchen', mainNav: 'Hauptnavigation',
  favorites: 'Favoriten', orders: 'Bestellungen', proRequestsSent: 'Meine gesendeten Anfragen', profile: 'Profil',
};

export const auth: Dict['auth'] = {
  title: 'Mein Konto erstellen',
  steps: { 1: 'Sie sind', 2: 'Ihre Angaben', 3: 'Anmeldeart', 4: 'Weiterempfehlen' },
  stepOf: (step, total) => `Schritt ${step} von ${total}`,
  progress: (step, total, title) => `Schritt ${step} von ${total}: ${title}`,
  accountType: 'Kontoart',
  particulier: 'Privatperson', particulierDetail: 'Getrocknete und verarbeitete Produkte, zu Ihnen nach Hause geliefert.',
  pro: 'Geschäftskunde', proDetail: 'Großhändler oder Importeur: Mengen, EXW oder FOB, per Luft- oder Seefracht.',
  activity: 'Ihre Tätigkeit', grossiste: 'Großhändler', importateur: 'Importeur',
  name: 'Ihr Name', company: 'Unternehmen', phone: 'Telefon', whatsapp: 'WhatsApp', whatsappHint: 'Wir schreiben Ihnen an diese Nummer.',
  email: 'E-Mail', emailPlaceholder: 'name@beispiel.de', country: 'Land', countryHint: 'Es bestimmt die angezeigten Produkte, Preise und die Währung.', chooseCountry: 'Land wählen',
  language: 'Sprache', languageHint: 'Die gesamte Website und unsere Nachrichten erscheinen in dieser Sprache. Sie können sie jederzeit ändern.',
  loginIntro: 'Wie finden Sie Ihr Konto wieder? Keine kostenpflichtige SMS: Sie melden sich mit Ihrer Nummer oder Ihrer E-Mail an.',
  loginChoice: 'Anmeldeart', loginPhone: 'Telefonnummer', loginPhoneDetail: (phone) => `Ihr Konto wird über ${phone} gefunden.`,
  loginEmail: 'E-Mail-Adresse', loginEmailDetail: 'Mit Ihrer E-Mail — keine SMS-Kosten.', yourEmail: 'Ihre E-Mail',
  shareIntro: 'Letzter Schritt, optional: Stellen Sie Tropicaura Ihren Liebsten über WhatsApp vor — kostenlos.',
  shareButton: 'Über WhatsApp teilen',
  shareText: (url) => `Entdecke Tropicaura: Obst und Gemüse aus dem Senegal, frisch, getrocknet und verarbeitet. ${url}`,
  create: 'Mein Konto erstellen',
  errors: {
    name: 'Bitte geben Sie Ihren Namen ein.', company: 'Bitte geben Sie den Namen Ihres Unternehmens ein.',
    phone: 'Geben Sie eine Nummer mit Ländervorwahl ein, zum Beispiel +221 77 123 45 67.',
    country: 'Wählen Sie Ihr Land: Angebote und Produkte hängen davon ab.',
    email: 'Diese Adresse scheint unvollständig. Korrigieren Sie sie oder lassen Sie das Feld leer.',
    whatsapp: 'Geben Sie Ihre WhatsApp-Nummer mit Ländervorwahl ein: Dort schreiben wir Ihnen.',
    loginEmail: 'Geben Sie für diese Anmeldeart eine gültige E-Mail-Adresse ein.',
  },
};
