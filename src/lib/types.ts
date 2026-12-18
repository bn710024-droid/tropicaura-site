// Types du catalogue et du compte client — structure volontairement proche du schéma
// `lib/catalog/schema.ts` de l'application de référence, pour qu'un futur branchement à
// une vraie tour de contrôle ne demande pas de refonte des écrans.

/** Rayon : identifiant publié par la tour. */
export type CategoryId = string;

export type FilterId = string;

export type VisibilityMode = 'pays' | 'monde' | 'monde_sauf';
export type Visibility = { mode: VisibilityMode; countries: string[] };

export type FormatCountrySetting = {
  mode: VisibilityMode;
  countries: string[];
  available?: boolean;
  /** undefined = prix d'origine ; null = prix à compléter ; nombre = prix propre. */
  price?: number | null;
  currency?: string;
  photo?: string;
  preview?: string;
};

export type ProductFormat = {
  id: string;
  label: string;
  detail: string;
  grams: number | null;
  /** Prix GLOBAL de l'emballage entier (jamais un prix au kilo). */
  price: number | null;
  /** Prix normal, quand une promotion a baissé `price`. */
  was?: number;
  noun: [string, string];
  /** Unité et nom de l'emballage en français (pour l'équipe), quand ils sont traduits. */
  teamNoun?: [string, string];
  teamLabel?: string;
  description?: string;
  image?: string;
  /** Photo du produit avec son emballage : habille l'aperçu de la fiche une fois choisi. */
  preview?: string;
  /** Emballage par défaut (tour) : premier de la liste, la fiche s'ouvre dessus. */
  isDefault?: boolean;
  available?: boolean;
  min?: number;
  step?: number;
  max?: number;
  currency?: string;
  visibility?: Visibility;
  settings?: FormatCountrySetting[];
};

export type Mode = 'avion' | 'bateau';
export type Incoterm = 'EXW' | 'FOB';

export type WholesaleOffer = {
  mode: Mode | null;
  available?: boolean;
  prices: { EXW: number | null; FOB: number | null };
  priceUnit?: 'kg' | 'conteneur';
  minQty?: number;
  stepQty?: number;
  maxQty?: number;
  containerKg?: number | null;
};

export type Product = {
  id: string;
  name: string;
  /** Nom français (envoyé à l'équipe), quand le nom affiché est traduit. */
  teamName?: string;
  variety: string;
  category: CategoryId;
  origin: string;
  price: number;
  /** Promotion en cours : `price` est le prix remisé, `was` le prix normal (affiché barré). */
  was?: number;
  promo?: import('./promotions').Promo;
  unit: 'kg' | 'unit';
  unitLabel: string;
  noun: [string, string];
  /** Unité en français (pour l'équipe), quand `noun` est traduit. */
  teamNoun?: [string, string];
  step: number;
  min?: number;
  max?: number;
  tint: string;
  season: number[];
  bio: boolean;
  rating: number;
  reviews: number;
  kcal: number;
  fibres: number;
  vitC: number;
  description: string;
  tip: string;
  image: string;
  /** Vrai : donnée de démonstration, à remplacer par le catalogue réel. */
  demo?: boolean;
  visibility?: Visibility;
  formats?: ProductFormat[];
  wholesale?: WholesaleOffer[];
  /** Devise des prix de ce produit pour le visiteur (calculée par la tour). */
  currency: string;
  /** Vrai : prix non communiqué (« Prix sur demande » pour un pro). */
  noPrice?: boolean;
  /** Produit emballé : vendu seulement par ses emballages. */
  packed?: boolean;
  /** Box d'une annonce (lib/boxes.ts) : son contenu, sa phrase, la fin de l'annonce. */
  box?: import('./box').Box;
  boxText?: string;
  boxEnds?: string | null;
  /** Espace Pros : fiche pro (statut, compte à rebours, calibres, logistique, médias…). */
  pro?: import('./tower').TowerPro;
};

export type QuantityRules = {
  standard: { minKg: number; stepKg: number; maxKg: number };
  avion: { minKg: number; stepKg: number; maxKg: number };
  bateau: {
    minContainers: number;
    stepContainers: number;
    maxContainers: number;
    containerKg: number | null;
    containerLabel: string;
  };
};

export const DEFAULT_RULES: QuantityRules = {
  standard: { minKg: 500, stepKg: 100, maxKg: 100000 },
  avion: { minKg: 500, stepKg: 500, maxKg: 100000 },
  bateau: {
    minContainers: 1,
    stepContainers: 1,
    maxContainers: 99,
    containerKg: 22000,
    containerLabel: 'Europe',
  },
};

export type GpDelivery = { country: string; options: ('domicile' | 'aéroport')[] };

/** Profil du compte : chacun voit un catalogue et des parcours différents. */
export type AccountType = 'particulier' | 'grossiste' | 'importateur';

export type Account = {
  id: string;
  /** Secret du compte (64 caractères hexadécimaux), créé dans le navigateur ; exigé par la tour pour le panier. */
  secret?: string;
  type: AccountType;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  whatsapp?: string;
  /** Pays du compte : pilote la visibilité des produits et des emballages. */
  country: string | null;
  /** Identifiant choisi pour retrouver le compte (étape « Choix de connexion »). */
  login?: 'tel' | 'email';
  /** Langue choisie à l'inscription (le site et les messages de l'équipe). */
  lang?: import('../i18n/langs').Lang;
  createdAt: string;
};

export type Address = {
  label: string;
  country: string;
  city: string;
  details: string;
};

export type CartLine = {
  /** `produit` seul, ou `produit:emballage` — jamais mélangés. */
  id: string;
  qty: number;
};

export type OrderStatus =
  | 'attente'
  | 'confirmee'
  | 'preparation'
  | 'expediee'
  | 'livree'
  | 'annulee';

export type OrderLine = {
  id: string;
  productId: string;
  name: string;
  formatLabel?: string;
  qty: number;
  qtyText: string;
  unitPrice: number;
  currency: string;
  lineTotal: number;
  image: string;
};

export type Order = {
  reference: string;
  createdAt: string;
  lines: OrderLine[];
  totalsByCurrency: { currency: string; amount: number }[];
  transportCost: number;
  /** Transport offert par une promotion : ce qu'il aurait coûté. */
  transportOffered?: number;
  gifts?: { promoId: string; name: string; qty: number }[];
  status: OrderStatus;
  statusAt: string;
  forSelf: boolean;
  address?: Address;
  country: string;
  payment: string;
  location?: { lat: number; lng: number; accuracy: number } | null;
  locationLink?: string;
  delivery: 'domicile' | 'aeroport' | null;
  demo: true;
  /** Envoi à la tour : en cours, reçu, ou échoué (réseau). */
  sent?: 'pending' | 'sent' | 'failed';
};

export type ProRequestStatus =
  | 'interet'
  | 'contacte'
  | 'discussion'
  | 'contrat'
  | 'preparation'
  | 'livraison'
  | 'livree'
  | 'annulee';

export type ProRequest = {
  reference: string;
  createdAt: string;
  productId: string;
  productName: string;
  mode: Mode | null;
  incoterm: Incoterm;
  qty: number;
  qtyText: string;
  status: ProRequestStatus;
  statusAt: string;
  note: string;
  /** Demande de plusieurs produits (page « Ma demande ») ; absente sur les anciennes demandes. */
  lines?: { productId: string; name: string; mode: Mode | null; qtyText: string; unitPrice: number | null; total: number | null }[];
  currency?: string;
  demo: true;
};

/** Mode d'une offre pro : avion, bateau, ou standard (offre sans mode). */
export type OfferMode = 'avion' | 'bateau' | 'standard';

/** Ligne de la demande pro en cours, prix recalculé selon l'incoterm. */
export type RequestLine = {
  lineId: string;
  product: Product;
  mode: OfferMode;
  /** Prix d'une unité commandée (kg, ou conteneur au bateau) ; null = prix sur demande. */
  unitPrice: number | null;
  currency: string;
  unit: 'kg' | 'conteneur';
  noun: [string, string];
  min: number;
  step: number;
  max: number;
  containerKg: number | null;
  shownPrice: number | null;
  shownUnit: string;
};

export type MissingProductRequest = {
  id: string;
  product: string;
  details: string;
  name: string;
  phone: string;
  email: string;
  country: string | null;
  createdAt: string;
  transmitted: boolean;
};
