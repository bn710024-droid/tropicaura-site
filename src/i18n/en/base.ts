import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'Back', continue: 'Continue', close: 'Close', cancel: 'Cancel', save: 'Save', send: 'Send', edit: 'Edit', remove: 'Remove', seeAll: 'See all', loading: 'Loading…', optional: 'Optional.', search: 'Search', language: 'Language', chooseLanguage: 'Choose language',
  particuliers: 'Shoppers', professionnels: 'Professionals', grossistesImportateurs: 'Wholesalers & importers', createAccount: 'Create my account', priceOnRequest: 'Price on request', priceToComplete: 'Price coming soon',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA, home',
  switchToParticuliers: 'Switch to the shoppers area',
  switchToPros: 'Switch to the wholesalers & importers area',
  switchLabel: (current, other) => `${current} — switch to the ${other} area`,
  otherParticuliers: 'shoppers',
  otherPros: 'wholesalers & importers',
  sections: 'Site sections', market: 'Market', videos: 'Videos', searchPlaceholder: 'Search', searchLabel: 'Search for a fruit or vegetable', mainNav: 'Main navigation',
  favorites: 'Favourites', orders: 'Orders', proRequestsSent: 'My sent requests', profile: 'Profile',
};

export const auth: Dict['auth'] = {
  title: 'Create my account',
  steps: { 1: 'You are', 2: 'Your details', 3: 'Sign-in method', 4: 'Spread the word' },
  stepOf: (step, total) => `Step ${step} of ${total}`,
  progress: (step, total, title) => `Step ${step} of ${total}: ${title}`,
  accountType: 'Account type',
  particulier: 'Individual', particulierDetail: 'Dried and processed products, delivered to your door.',
  pro: 'Professional', proDetail: 'Wholesaler or importer: volumes, EXW or FOB, air or sea.',
  activity: 'Your business', grossiste: 'Wholesaler', importateur: 'Importer',
  name: 'Your name', company: 'Company', phone: 'Phone', whatsapp: 'WhatsApp', whatsappHint: 'We will message you on this number.',
  email: 'Email', emailPlaceholder: 'name@example.com', country: 'Country', countryHint: 'It sets the products, prices and currency you see.', chooseCountry: 'Choose a country',
  language: 'Language', languageHint: 'The whole site and our messages appear in this language. You can change it at any time.',
  loginIntro: 'How will you find your account again? No paid SMS: you sign in with your number or your email.',
  loginChoice: 'Sign-in method', loginPhone: 'Phone number', loginPhoneDetail: (phone) => `Your account is found with ${phone}.`,
  loginEmail: 'Email address', loginEmailDetail: 'With your email — no SMS charges.', yourEmail: 'Your email',
  shareIntro: 'Last step, optional: introduce Tropicaura to your family and friends on WhatsApp — free.',
  shareButton: 'Share on WhatsApp',
  shareText: (url) => `Discover Tropicaura: fruit and vegetables from Senegal, fresh, dried and processed. ${url}`,
  create: 'Create my account',
  errors: {
    name: 'Please enter your name.', company: 'Please enter your company name.',
    phone: 'Enter a number with the country code, for example +221 77 123 45 67.',
    country: 'Choose your country: offers and products depend on it.',
    email: 'This address looks incomplete. Correct it or leave the field empty.',
    whatsapp: 'Enter your WhatsApp number with the country code: this is where we will message you.',
    loginEmail: 'Enter a valid email address for this sign-in method.',
  },
};
