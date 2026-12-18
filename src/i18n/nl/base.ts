import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'Terug', continue: 'Doorgaan', close: 'Sluiten', cancel: 'Annuleren', save: 'Opslaan', send: 'Versturen', edit: 'Wijzigen', remove: 'Verwijderen', seeAll: 'Alles bekijken', loading: 'Laden…', optional: 'Optioneel.', search: 'Zoeken', language: 'Taal', chooseLanguage: 'Taal kiezen',
  particuliers: 'Particulieren', professionnels: 'Professionals', grossistesImportateurs: 'Groothandels en importeurs', createAccount: 'Mijn account aanmaken', priceOnRequest: 'Prijs op aanvraag', priceToComplete: 'Prijs volgt',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA, home',
  switchToParticuliers: 'Naar de ruimte voor particulieren',
  switchToPros: 'Naar de ruimte voor groothandels en importeurs',
  switchLabel: (current, other) => `${current} — naar de ruimte voor ${other}`,
  otherParticuliers: 'particulieren',
  otherPros: 'groothandels en importeurs',
  sections: 'Onderdelen van de site', market: 'Markt', videos: 'Video’s', searchPlaceholder: 'Zoeken', searchLabel: 'Zoek een fruit- of groentesoort', mainNav: 'Hoofdnavigatie',
  favorites: 'Favorieten', orders: 'Bestellingen', proRequestsSent: 'Mijn verstuurde aanvragen', profile: 'Profiel',
};

export const auth: Dict['auth'] = {
  title: 'Mijn account aanmaken',
  steps: { 1: 'U bent', 2: 'Uw gegevens', 3: 'Inlogmethode', 4: 'Aanbevelen' },
  stepOf: (step, total) => `Stap ${step} van ${total}`,
  progress: (step, total, title) => `Stap ${step} van ${total}: ${title}`,
  accountType: 'Soort account',
  particulier: 'Particulier', particulierDetail: 'Gedroogde en bewerkte producten, bij u thuisbezorgd.',
  pro: 'Professional', proDetail: 'Groothandel of importeur: volumes, EXW of FOB, per vliegtuig of schip.',
  activity: 'Uw activiteit', grossiste: 'Groothandel', importateur: 'Importeur',
  name: 'Uw naam', company: 'Bedrijf', phone: 'Telefoon', whatsapp: 'WhatsApp', whatsappHint: 'We sturen u berichten op dit nummer.',
  email: 'E-mail', emailPlaceholder: 'naam@voorbeeld.nl', country: 'Land', countryHint: 'Bepaalt welke producten, prijzen en valuta u ziet.', chooseCountry: 'Kies een land',
  language: 'Taal', languageHint: 'De hele site en onze berichten verschijnen in deze taal. U kunt deze op elk moment wijzigen.',
  loginIntro: 'Hoe vindt u uw account terug? Geen betaalde sms: u logt in met uw nummer of uw e-mail.',
  loginChoice: 'Inlogmethode', loginPhone: 'Telefoonnummer', loginPhoneDetail: (phone) => `Uw account wordt gevonden met ${phone}.`,
  loginEmail: 'E-mailadres', loginEmailDetail: 'Met uw e-mail — geen sms-kosten.', yourEmail: 'Uw e-mail',
  shareIntro: 'Laatste stap, optioneel: laat uw naasten Tropicaura ontdekken via WhatsApp — gratis.',
  shareButton: 'Delen via WhatsApp',
  shareText: (url) => `Ontdek Tropicaura: groente en fruit uit Senegal, vers, gedroogd en bewerkt. ${url}`,
  create: 'Mijn account aanmaken',
  errors: {
    name: 'Vul uw naam in.', company: 'Vul de naam van uw bedrijf in.',
    phone: 'Vul een nummer in met de landcode, bijvoorbeeld +221 77 123 45 67.',
    country: 'Kies uw land: aanbod en producten hangen ervan af.',
    email: 'Dit adres lijkt onvolledig. Verbeter het of laat het veld leeg.',
    whatsapp: 'Vul uw WhatsApp-nummer in met de landcode: daar sturen we u berichten.',
    loginEmail: 'Vul een geldig e-mailadres in voor deze inlogmethode.',
  },
};
