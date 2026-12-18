import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { checkQuantity as checkQuantityRule, quantityText, resolveOffer, round2 } from '../lib/rules';
import { browserLang, newAccountKeys, send, watchCatalog, ORDERS_ENDPOINT, REFRESH_MS, type Lang, type Space, type TowerCatalog } from '../lib/tower';
import { siteCatalog, type SiteCatalog } from '../lib/catalog';
import { isLang } from '../i18n/langs';
import { tNow } from '../i18n';
import { buildCartPayload, useCartSync, type CartTime } from '../lib/cartSync';
import { promoGains, type Promo, type PromoProgress } from '../lib/promotions';
import { progressOf, relevantPromos, usePromoClock } from '../lib/promos';
import { fetchTracking, type Tracked } from '../lib/follow';
import type {
  Account,
  AccountType,
  Address,
  CartLine,
  Incoterm,
  MissingProductRequest,
  Order,
  OrderLine,
  ProRequest,
  OfferMode,
  RequestLine,
  ProRequestStatus,
  Product,
  ProductFormat,
} from '../lib/types';

const STORAGE_KEY = 'tropicaura-web-client-v1';
/** Pays d'un visiteur qui n'a encore rien choisi. */
const DEFAULT_COUNTRY = 'SN';

type BySpace<T> = Record<Space, T>;

/**
 * Ancien format (un seul panier, une seule liste de favoris) : le panier va aux particuliers (les
 * pros n'ont pas de panier) ; les favoris vont aux deux espaces, chacun ne montre que les siens.
 */
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isCart = (v: unknown): v is Record<string, number> => isObject(v) && Object.values(v).every((q) => typeof q === 'number' && q > 0);
const isFavs = (v: unknown): v is string[] => Array.isArray(v) && v.every((id) => typeof id === 'string');

/** Lecture tolérante : une valeur abîmée donne une liste vide, jamais une page cassée ni un compte perdu. */
function bySpace<T>(raw: unknown, valid: (v: unknown) => v is T, empty: () => T, legacyToB2b: boolean): BySpace<T> {
  const one = (v: unknown) => (valid(v) ? v : empty());
  if (isObject(raw) && ('b2c' in raw || 'b2b' in raw)) return { b2c: one(raw.b2c), b2b: one(raw.b2b) };
  return { b2c: one(raw), b2b: legacyToB2b ? one(raw) : empty() };
}

type CartClock = { times: Record<string, CartTime>; at: string };

const isClock = (v: unknown): v is CartClock =>
  isObject(v) && isObject(v.times) && typeof v.at === 'string';

type Persisted = {
  /** Particulier ou grossiste / importateur : choisi à la première visite, modifiable. */
  visitor: Space | null;
  /** Pays choisi sans compte (le compte, lui, décide). */
  country: string | null;
  lang: Lang;
  account: Account | null;
  /** Particuliers et pros sont deux espaces séparés : un panier et des favoris par espace. */
  favorites: BySpace<string[]>;
  cart: BySpace<Record<string, number>>;
  address: Address | null;
  phone: string;
  email: string;
  incoterm: Incoterm;
  orders: Order[];
  proRequests: ProRequest[];
  missingRequests: MissingProductRequest[];
  /** Panier des particuliers : date d'ajout et de modification de chaque ligne, et du panier. */
  cartClock: CartClock;
};

const TRACKING_KEY = 'tropicaura-web-suivi-v1';
/** Suivi gardé à la dernière lecture de la tour, pour le compte connecté (effacé à la déconnexion). */
function loadTracking(): { account: string; byRef: Record<string, Tracked> } {
  try {
    const raw = JSON.parse(localStorage.getItem(TRACKING_KEY) ?? 'null');
    if (raw && typeof raw.account === 'string' && raw.byRef && typeof raw.byRef === 'object') return raw;
  } catch {
    // Illisible : on repart de rien.
  }
  return { account: '', byRef: {} };
}

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw);
    return {
      visitor: parsed.visitor === 'b2b' || parsed.visitor === 'b2c' ? parsed.visitor : null,
      country: typeof parsed.country === 'string' ? parsed.country : null,
      lang: isLang(parsed.lang) ? parsed.lang : browserLang(),
      account: parsed.account ?? null,
      favorites: bySpace(parsed.favorites, isFavs, () => [], true),
      cart: bySpace(parsed.cart, isCart, () => ({}), false),
      address: parsed.address ?? null,
      phone: parsed.phone ?? '',
      email: parsed.email ?? '',
      incoterm: parsed.incoterm === 'FOB' ? 'FOB' : 'EXW',
      orders: parsed.orders ?? [],
      proRequests: parsed.proRequests ?? [],
      missingRequests: parsed.missingRequests ?? [],
      cartClock: isClock(parsed.cartClock) ? parsed.cartClock : { times: {}, at: '' },
    };
  } catch {
    return {
      visitor: null,
      country: null,
      lang: browserLang(),
      account: null,
      favorites: { b2c: [], b2b: [] },
      cart: { b2c: {}, b2b: {} },
      address: null,
      phone: '',
      email: '',
      incoterm: 'EXW',
      orders: [],
      proRequests: [],
      missingRequests: [],
      cartClock: { times: {}, at: '' },
    };
  }
}

/** Sépare une ligne de panier `produit` ou `produit:emballage`. */
export function splitLineId(lineId: string): { productId: string; formatId: string | null } {
  const idx = lineId.indexOf(':');
  if (idx === -1) return { productId: lineId, formatId: null };
  return { productId: lineId.slice(0, idx), formatId: lineId.slice(idx + 1) };
}

export type ResolvedLine = {
  lineId: string;
  product: Product;
  format: ProductFormat | null;
  name: string;
  formatLabel?: string;
  image: string;
  price: number | null;
  /** Prix normal, si une promotion l'a baissé. */
  was?: number;
  currency: string;
  unitLabel: string;
  noun: [string, string];
  /** Unité en français, envoyée à l'équipe. */
  teamNoun: [string, string];
  /** Nom français de l'emballage, envoyé à l'équipe. */
  teamFormatLabel?: string;
  min: number;
  step: number;
  max: number;
};

function resolveLine(lineId: string, byId: Record<string, Product>): ResolvedLine | null {
  const { productId, formatId } = splitLineId(lineId);
  const product = byId[productId];
  if (!product) return null;
  if (formatId) {
    // Emballages déjà calculés par la tour pour le pays du visiteur.
    const format = (product.formats ?? []).find((f) => f.id === formatId);
    if (!format) return null;
    return {
      lineId,
      product,
      format,
      name: product.name,
      formatLabel: `${format.label}${format.detail ? ` · ${format.detail}` : ''}`,
      teamFormatLabel: `${format.teamLabel ?? format.label}${format.detail ? ` · ${format.detail}` : ''}`,
      image: format.preview || format.image || product.image,
      price: format.price,
      was: format.was,
      currency: format.currency ?? 'EUR',
      unitLabel: format.grams ? `${format.grams}\u00a0g` : format.noun[0],
      noun: format.noun,
      teamNoun: format.teamNoun ?? format.noun,
      min: format.min ?? 1,
      step: format.step ?? 1,
      max: format.max ?? 999,
    };
  }
  return {
    lineId,
    product,
    format: null,
    name: product.name,
    image: product.image,
    price: product.noPrice ? null : product.price,
    was: product.was,
    currency: product.currency,
    unitLabel: product.unitLabel,
    noun: product.noun,
    teamNoun: product.teamNoun ?? product.noun,
    min: product.min ?? product.step,
    step: product.step,
    max: product.max ?? (product.unit === 'kg' ? 200 : 60),
  };
}

type StoreValue = {
  /** Catalogue de la tour, calculé pour l'espace, le pays et la langue du visiteur. */
  catalog: SiteCatalog;
  doc: TowerCatalog | null;
  loaded: boolean;
  visitor: Space | null;
  setVisitor: (v: Space) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  setCountry: (c: string) => void;
  sendProgramme: (input: Record<string, unknown>) => Promise<{ ok: boolean; reference: string }>;
  account: Account | null;
  isPro: boolean;
  country: string | null;
  setAccountCountry: (country: string) => void;
  setAccountWhatsapp: (whatsapp: string) => void;
  createAccount: (data: Omit<Account, 'id' | 'createdAt'>) => void;
  logout: () => void;

  favorites: string[];
  toggleFavorite: (id: string) => boolean;

  cart: Record<string, number>;
  cartLines: CartLine[];
  resolveLine: (lineId: string) => ResolvedLine | null;
  setQty: (lineId: string, qty: number) => void;
  addToCart: (lineId: string, qty?: number) => void;
  cartCount: number;
  subtotalsByCurrency: { currency: string; amount: number }[];
  singleCurrencyTotal: number | null;
  /** Promotions en cours qui concernent ce visiteur (pays, devise). */
  promotions: Promo[];
  /** Avancement du panier vers un cadeau ou la livraison offerte. */
  promoProgress: (destination?: string | null, only?: string) => PromoProgress[];

  address: Address | null;
  setAddress: (a: Address) => void;
  phone: string;
  setPhone: (p: string) => void;
  email: string;
  setEmail: (e: string) => void;

  incoterm: Incoterm;
  setIncoterm: (i: Incoterm) => void;

  visibleCatalog: Product[];
  isVisible: (p: Product) => boolean;
  formatsFor: (p: Product) => ProductFormat[];

  placeOrder: (opts: {
    forSelf: boolean;
    address: Address;
    location?: { lat: number; lng: number; accuracy: number } | null;
    locationLink?: string;
    payment: string;
    transport: boolean;
    /** Commander cette seule ligne (une box) ; le reste du panier attend. */
    only?: string;
  }) => Order;
  orders: Order[];
  /** Suivi lu sur la tour, par référence (statut, dates, étape d'une demande pro). */
  tracking: Record<string, Tracked>;

  proRequests: ProRequest[];
  /** Pros : ajoute une offre (mode) à la demande en cours — rien n'est envoyé. */
  addToRequest: (productId: string, mode: OfferMode, qty: number) => void;
  /** Pros : une ligne de la demande en cours, prix recalculé selon l'incoterm choisi. */
  resolveRequestLine: (lineId: string) => RequestLine | null;
  /** Pros : envoie toute la demande en cours (message facultatif). Compte obligatoire. */
  sendRequest: (note: string) => Promise<{ ok: boolean; reference: string }>;

  missingRequests: MissingProductRequest[];
  submitMissingProduct: (opts: { product: string; details: string; name: string; phone: string; email: string }) => {
    ok: boolean;
    duplicate: boolean;
  };

  checkQuantity: typeof checkQuantityRule;
};

const StoreContext = createContext<StoreValue | null>(null);


export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(loadPersisted, []);
  // Arrivée depuis la vitrine (`?espace=pro|particulier`) : l'espace demandé, si aucun compte ne décide.
  const [visitor, setVisitorState] = useState<Space | null>(() => {
    const asked = new URLSearchParams(window.location.search).get('espace');
    if (!initial.account && (asked === 'pro' || asked === 'particulier')) return asked === 'pro' ? 'b2b' : 'b2c';
    return initial.visitor;
  });
  const [chosenCountry, setChosenCountry] = useState<string | null>(initial.country);
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [account, setAccount] = useState<Account | null>(initial.account);
  const [favoritesBySpace, setFavoritesBySpace] = useState<BySpace<string[]>>(initial.favorites);
  const [cartBySpace, setCartBySpace] = useState<BySpace<Record<string, number>>>(initial.cart);
  const [address, setAddressState] = useState<Address | null>(initial.address);
  const [phone, setPhone] = useState(initial.phone);
  const [email, setEmail] = useState(initial.email);
  const [incoterm, setIncoterm] = useState<Incoterm>(initial.incoterm);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [proRequests, setProRequests] = useState<ProRequest[]>(initial.proRequests);
  const [missingRequests, setMissingRequests] = useState<MissingProductRequest[]>(initial.missingRequests);
  const [cartClock, setCartClock] = useState<CartClock>(initial.cartClock);

  useEffect(() => {
    const data: Persisted = {
      visitor,
      country: chosenCountry,
      lang,
      account,
      favorites: favoritesBySpace,
      cart: cartBySpace,
      address,
      phone,
      email,
      incoterm,
      orders,
      proRequests,
      missingRequests,
      cartClock,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [account, favoritesBySpace, cartBySpace, address, phone, email, incoterm, orders, proRequests, missingRequests, cartClock, visitor, chosenCountry, lang]);

  // Espace : celui du compte s'il y en a un, sinon le choix de la première visite.
  const accountPro = account ? account.type === 'grossiste' || account.type === 'importateur' : null;
  const space: Space = accountPro === null ? (visitor ?? 'b2c') : accountPro ? 'b2b' : 'b2c';
  const isPro = space === 'b2b';
  useEffect(() => {
    document.documentElement.dataset.espace = space;
  }, [space]);
  // Panier et favoris de l'espace affiché ; l'autre espace garde les siens, intacts.
  const favorites = favoritesBySpace[space];
  const cart = cartBySpace[space];
  const setFavorites = useCallback(
    (next: (f: string[]) => string[]) => setFavoritesBySpace((all) => ({ ...all, [space]: next(all[space]) })),
    [space],
  );
  const setCart = useCallback(
    (next: Record<string, number> | ((c: Record<string, number>) => Record<string, number>)) =>
      setCartBySpace((all) => ({ ...all, [space]: typeof next === 'function' ? next(all[space]) : next })),
    [space],
  );
  // Pays : celui du compte (il décide de la devise), sinon celui choisi, sinon le Sénégal.
  const country = account?.country || chosenCountry || DEFAULT_COUNTRY;
  const [received, setDoc] = useState<TowerCatalog | null>(null);
  useEffect(() => watchCatalog(space, country, lang, setDoc), [space, country, lang]);
  // Seul le catalogue calculé pour l'espace et le pays affichés compte : après un changement de
  // pays, l'ancien (autres prix, autre devise) disparaît tout de suite au lieu de rester commandable
  // jusqu'à la réponse de la tour.
  const doc = received && received.resolved.space === space && received.resolved.country === country.toUpperCase() ? received : null;
  const livePromos = useMemo(() => (space === 'b2c' ? (doc?.promotions ?? []) : []), [space, doc]);
  const promoNow = usePromoClock(livePromos);
  const catalog = useMemo(() => siteCatalog(doc, promoNow), [doc, promoNow]);
  const promotions = useMemo(
    () => (doc ? relevantPromos(livePromos, catalog.products, doc.resolved.country, doc.resolved.currency, promoNow) : []),
    [doc, livePromos, catalog, promoNow],
  );
  // Suivi des commandes et demandes du compte, réglé par l'équipe dans la tour (comme l'app).
  // Dernier suivi connu, gardé dans ce navigateur : la page « En cours » s'ouvre directement sur la
  // bonne scène, et reste lisible hors connexion.
  const accountId = account?.id ?? '';
  const [tracked, setTracked] = useState<{ account: string; byRef: Record<string, Tracked> }>(() => loadTracking());
  const tracking = useMemo(() => (accountId && tracked.account === accountId ? tracked.byRef : {}), [accountId, tracked]);
  useEffect(() => {
    if (!accountId) {
      // Déconnexion : le suivi gardé (livreur, note au livreur) ne reste pas dans le navigateur.
      localStorage.removeItem(TRACKING_KEY);
      return;
    }
    let alive = true;
    const load = () =>
      fetchTracking(accountId).then((list) => {
        if (!alive || !list) return;
        const next = { account: accountId, byRef: Object.fromEntries(list.map((t) => [t.reference, t])) };
        setTracked(next);
        try {
          localStorage.setItem(TRACKING_KEY, JSON.stringify(next));
        } catch {
          // Stockage plein ou refusé : le suivi reste en mémoire.
        }
      });
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [accountId]);
  const setVisitor = useCallback((v: Space) => setVisitorState(v), []);
  const setCountry = useCallback((c: string) => setChosenCountry(c), []);

  const setAccountCountry = useCallback((c: string) => {
    setAccount((a) => (a ? { ...a, country: c } : a));
  }, []);

  const setAccountWhatsapp = useCallback((whatsapp: string) => setAccount((a) => (a ? { ...a, whatsapp } : a)), []);

  const createAccount = useCallback((data: Omit<Account, 'id' | 'createdAt'>) => {
    // Même modèle que l'application : identifiant aléatoire et secret créés sur l'appareil.
    const keys = newAccountKeys();
    setAccount({ ...data, id: keys.id, secret: keys.secret, createdAt: new Date().toISOString() } as Account);
    return;
    setAccount({ ...data, id: `acc-${Date.now()}`, createdAt: new Date().toISOString() });
  }, []);

  const logout = useCallback(() => setAccount(null), []);

  const toggleFavorite = useCallback((id: string) => {
    let added = false;
    setFavorites((f) => {
      if (f.includes(id)) {
        added = false;
        return f.filter((x) => x !== id);
      }
      added = true;
      return [...f, id];
    });
    return added;
  }, [setFavorites]);

  // La tour n'envoie que ce qui est proposé dans le pays du visiteur.
  const isVisible = useCallback((p: Product) => !!catalog.byId[p.id], [catalog]);
  const formatsFor = useCallback((p: Product) => p.formats ?? [], []);
  const visibleCatalog = catalog.products;

  /** Date d'ajout / de modification d'une ligne, pour la page « Paniers » de la tour. */
  const stamp = useCallback((lineId: string, kept: boolean) => {
    const now = new Date().toISOString();
    setCartClock((c) => {
      const times = { ...c.times };
      if (kept) times[lineId] = { addedAt: c.times[lineId]?.addedAt ?? now, updatedAt: now };
      else delete times[lineId];
      return { times, at: now };
    });
  }, []);

  const setQty = useCallback((lineId: string, qty: number) => {
    stamp(lineId, qty > 0);
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[lineId];
      else next[lineId] = qty;
      return next;
    });
  }, [setCart, stamp]);

  const addToCart = useCallback(
    (lineId: string, qty?: number) => {
      const resolved = resolveLine(lineId, catalog.byId);
      if (!resolved) return;
      const startQty = qty ?? resolved.min;
      setCart((c) => ({ ...c, [lineId]: (c[lineId] ?? 0) + startQty }));
      stamp(lineId, true);
    },
    [catalog, setCart, stamp],
  );

  const cartLines: CartLine[] = useMemo(
    () => Object.entries(cart).map(([id, qty]) => ({ id, qty })),
    [cart],
  );

  const resolveLineBound = useCallback((lineId: string) => resolveLine(lineId, catalog.byId), [catalog]);


  const subtotalsByCurrency = useMemo(() => {
    const totals = new Map<string, number>();
    for (const line of cartLines) {
      const resolved = resolveLineBound(line.id);
      if (!resolved || resolved.price === null) continue;
      const cur = resolved.currency;
      totals.set(cur, round2((totals.get(cur) ?? 0) + resolved.price * line.qty));
    }
    return Array.from(totals.entries()).map(([currency, amount]) => ({ currency, amount }));
  }, [cartLines, resolveLineBound]);

  const promoProgress = useCallback(
    (destination?: string | null, only?: string) => {
      if (!doc) return [];
      const lines = cartLines.filter((l) => !only || l.id === only).flatMap((l) => {
        const r = resolveLineBound(l.id);
        return r ? [{ id: r.product.id, category: r.product.category, qty: l.qty, price: r.price, currency: r.currency, discounted: r.was !== undefined }] : [];
      });
      return progressOf(livePromos, lines, { country: doc.resolved.country, destination, currency: doc.resolved.currency });
    },
    [doc, cartLines, resolveLineBound, livePromos],
  );

  const singleCurrencyTotal =
    subtotalsByCurrency.length === 1 ? subtotalsByCurrency[0].amount : null;

  // Panier envoyé à la tour (particuliers avec compte), comme l'application. Rien tant que le
  // catalogue du pays n'est pas là (prix inconnus) ni avant la première modification du panier.
  const cartPayload = useMemo(() => {
    if (space !== 'b2c' || !account?.secret || !doc || !cartClock.at) return null;
    return buildCartPayload({
      account: {
        id: account.id,
        secret: account.secret,
        name: account.name,
        type: 'particulier',
        activity: null,
        company: account.company ?? '',
        phone: account.phone ?? '',
        email: account.email ?? '',
        whatsapp: account.whatsapp ?? '',
        country: account.country ?? doc.resolved.country,
      },
      cart,
      times: cartClock.times,
      infoOf: (lineId) => {
        const r = resolveLineBound(lineId);
        if (!r) return null;
        return {
          productId: r.product.id,
          product: r.name,
          formatLabel: r.formatLabel ?? null,
          unit: r.format ? 'unit' : r.product.unit === 'unit' ? 'unit' : 'kg',
          noun: r.noun,
          unitPrice: r.price,
          currency: r.currency,
        };
      },
      totals: subtotalsByCurrency,
      country: doc.resolved.country,
      incoterm,
      updatedAt: cartClock.at,
    });
  }, [space, account, doc, cart, cartClock, resolveLineBound, subtotalsByCurrency, incoterm]);
  useCartSync(cartPayload);

  const placeOrder = useCallback(
    (opts: {
      forSelf: boolean;
      address: Address;
      location?: { lat: number; lng: number; accuracy: number } | null;
      locationLink?: string;
      payment: string;
      transport: boolean;
      only?: string;
    }): Order => {
      const wanted = cartLines.filter((l) => !opts.only || l.id === opts.only);
      const lines: OrderLine[] = wanted
        .map((l) => {
          const r = resolveLineBound(l.id);
          if (!r || r.price === null) return null;
          const line: OrderLine = {
            id: l.id,
            productId: r.product.id,
            // Pour l'équipe : le nom français du produit, même si le client le voit traduit.
            name: r.product.teamName ? r.name.replace(r.product.name, r.product.teamName) : r.name,
            formatLabel: r.teamFormatLabel ?? r.formatLabel,
            qty: l.qty,
            // Pour l'équipe : l'unité en français, même si le client la voit traduite.
            qtyText: r.format
              ? `${l.qty}\u00a0${l.qty > 1 ? r.teamNoun[1] : r.teamNoun[0]} (${r.unitLabel})`
              : `${l.qty}\u00a0${r.product.unit === 'kg' ? 'kg' : l.qty > 1 ? r.teamNoun[1] : r.teamNoun[0]}`,
            unitPrice: r.price,
            currency: r.currency,
            lineTotal: round2(r.price * l.qty),
            image: r.image,
          };
          return line;
        })
        .filter((l): l is OrderLine => !!l);

      const totalsByCurrency = opts.only
        ? lines.map((l) => ({ currency: l.currency, amount: l.lineTotal }))
        : subtotalsByCurrency.map((t) => ({ ...t }));
      // Forfait du pays calculé par la tour ; une autre destination : tarif à confirmer (0 ici).
      const t = doc?.resolved.transport;
      const fullFee = opts.transport && t && t.fee !== null && opts.address.country === doc?.resolved.country ? t.fee : 0;
      // Cadeaux et livraison offerte ; la tour refait ce calcul à la réception.
      const gains = promoGains(promoProgress(opts.address.country, opts.only));
      const offered = gains.shipping ? fullFee : 0;
      const fee = round2(fullFee - offered);
      const used = [...new Set([...wanted.map((l) => resolveLineBound(l.id)?.product.promo?.id), ...gains.gifts.map((g) => g.promoId), offered > 0 ? gains.shipping?.id : undefined])].filter((x): x is string => !!x);
      if (fee && totalsByCurrency.length === 1) {
        totalsByCurrency[0].amount = round2(totalsByCurrency[0].amount + fee);
      }
      const reference = `TA-${Date.now().toString(36).toUpperCase()}`;
      const order: Order = {
        reference,
        createdAt: new Date().toISOString(),
        lines,
        totalsByCurrency,
        transportCost: fee,
        ...(offered > 0 ? { transportOffered: offered } : null),
        ...(gains.gifts.length > 0 ? { gifts: gains.gifts.map((g) => ({ promoId: g.promoId, name: g.label ? `${g.name} · ${g.label}` : g.name, qty: g.qty })) } : null),
        status: 'attente',
        statusAt: new Date().toISOString(),
        forSelf: opts.forSelf,
        address: opts.address,
        country: opts.address.country,
        payment: opts.payment,
        location: opts.location ?? null,
        locationLink: opts.locationLink,
        delivery: opts.address.country === 'SN' ? 'domicile' : null,
        demo: true,
        sent: 'pending',
      };
      setOrders((o) => [order, ...o]);
      setCart((c) => (opts.only ? Object.fromEntries(Object.entries(c).filter(([id]) => id !== opts.only)) : {}));
      setCartClock((c) => ({ times: opts.only ? Object.fromEntries(Object.entries(c.times).filter(([id]) => id !== opts.only)) : {}, at: new Date().toISOString() }));
      // Même envoi que l'application (`type: 'commande'`) : la tour recalcule les totaux.
      void send({
        version: 1,
        type: 'commande',
        reference,
        createdAt: order.createdAt,
        currency: lines[0]?.currency ?? 'EUR',
        // Unité et nom d'unité de chaque ligne (« sachet » / « sachets »), comme l'application.
        lines: lines.map((l) => {
          const r = resolveLineBound(l.id);
          const unit = r?.format || r?.product.unit === 'unit' ? 'unit' : 'kg';
          return { productId: l.id, product: l.formatLabel ? `${l.name} · ${l.formatLabel}` : l.name, quantity: l.qty, unit, unitNoun: r?.noun ?? null, unitPrice: l.unitPrice, quantityText: l.qtyText };
        }),
        transportCost: fee,
        // Ce que les promotions ont donné : la tour refait le calcul et signale tout écart.
        accountCountry: doc?.resolved.country ?? null,
        transportOffered: offered,
        gifts: gains.gifts.map((g) => g.promoId),
        promotions: used,
        payment: opts.payment,
        note: '',
        address: [opts.address.details, opts.address.city].filter(Boolean).join(', '),
        country: opts.address.country,
        forSelf: opts.forSelf,
        ...(opts.locationLink ? { locationLink: opts.locationLink } : null),
        ...(opts.location ? { location: opts.location } : null),
        customer: { accountId: account?.id ?? null, name: account?.name ?? '', email: email || account?.email || '', phone: phone || account?.phone || '' },
      }).then((result) => setOrders((os) => os.map((o) => (o.reference === reference ? { ...o, sent: result } : o))));
      return order;
    },
    [cartLines, resolveLineBound, subtotalsByCurrency, doc, account, email, phone, setCart, promoProgress],
  );


  // ── Demande pro en cours : lignes `produit@mode` dans le panier de l'espace Pros.
  const resolveRequestLine = useCallback(
    (lineId: string): RequestLine | null => {
      const at = lineId.lastIndexOf('@');
      if (at < 0) return null;
      const productId = lineId.slice(0, at);
      const mode = lineId.slice(at + 1) as OfferMode;
      const product = catalog.byId[productId];
      const offer = product?.wholesale?.find((o) => (o.mode ?? 'standard') === mode);
      if (!product || !offer) return null;
      const o = resolveOffer(offer, catalog.rules, incoterm);
      return {
        lineId,
        product,
        mode,
        unitPrice: o.noPrice ? null : o.price,
        currency: product.currency,
        unit: o.unit === 'unit' ? 'conteneur' : 'kg',
        noun: o.noun,
        min: o.min,
        step: o.step,
        max: o.max,
        containerKg: o.containerKg ?? null,
        shownPrice: o.shownPrice ?? null,
        shownUnit: o.shownUnit,
      };
    },
    [catalog, incoterm],
  );
  // Compteur du panier / de la demande : seulement les lignes proposées dans le catalogue du pays
  // (une offre retirée par la tour n'est ni affichée ni comptée). Catalogue en chargement : tout.
  const cartCount = useMemo(
    () => (doc ? cartLines.filter((l) => (isPro ? resolveRequestLine(l.id) : resolveLineBound(l.id))).length : cartLines.length),
    [doc, cartLines, isPro, resolveRequestLine, resolveLineBound],
  );
  const addToRequest = useCallback(
    (productId: string, mode: OfferMode, qty: number) => {
      const lineId = `${productId}@${mode}`;
      setCart((c) => ({ ...c, [lineId]: round2((c[lineId] ?? 0) + qty) }));
    },
    [setCart],
  );
  const sendRequest = useCallback(
    async (note: string) => {
      const reference = `PRO-${Date.now().toString(36).toUpperCase()}`;
      const lines = cartLines.map((l) => ({ l, r: resolveRequestLine(l.id) })).filter((x): x is { l: CartLine; r: RequestLine } => !!x.r);
      if (!account || lines.length === 0) return { ok: false, reference };
      const sent = lines.map(({ l, r }) => ({
        productId: r.product.id,
        product: r.product.name,
        mode: r.mode === 'standard' ? null : r.mode,
        quantity: l.qty,
        unit: r.unit,
        quantityKg: r.unit === 'kg' ? l.qty : r.containerKg ? l.qty * r.containerKg : null,
        unitPrice: r.unitPrice,
        total: r.unitPrice === null ? null : round2(l.qty * r.unitPrice),
        qtyText: quantityText({ unit: r.unit === 'kg' ? 'kg' : 'unit', noun: r.noun }, l.qty),
      }));
      const priced = sent.filter((x) => x.total !== null);
      const currency = lines[0].r.currency;
      // Même envoi que l'application (`type: 'demande_professionnelle'`, version 2) : une demande, plusieurs lignes.
      const result = await send({
        version: 2,
        type: 'demande_professionnelle',
        reference,
        createdAt: new Date().toISOString(),
        incoterm,
        currency,
        lines: sent.map((x) => ({ productId: x.productId, product: x.product, mode: x.mode, quantity: x.quantity, unit: x.unit, quantityKg: x.quantityKg, unitPrice: x.unitPrice, total: x.total })),
        estimatedTotal: round2(priced.reduce((sum, x) => sum + (x.total ?? 0), 0)),
        unpricedLines: sent.length - priced.length,
        customer: { accountId: account.id, activity: account.type, company: account.company ?? '', contact: account.name, phone: account.phone ?? '', email: account.email ?? '', whatsapp: account.whatsapp || account.phone || '' },
        destination: account.country ?? '',
        note: note.trim().slice(0, 600),
      });
      if (result !== 'sent') return { ok: false, reference };
      const first = sent[0];
      const req: ProRequest = {
        reference,
        createdAt: new Date().toISOString(),
        productId: first.productId,
        productName: sent.length > 1 ? tNow().misc.store.moreProducts(first.product, sent.length - 1) : first.product,
        mode: sent.every((x) => x.mode === first.mode) ? first.mode : null,
        incoterm,
        qty: first.quantity,
        qtyText: sent.length > 1 ? tNow().misc.store.productsCount(sent.length) : first.qtyText,
        status: 'interet',
        statusAt: new Date().toISOString(),
        note: note.trim(),
        lines: sent.map((x) => ({ productId: x.productId, name: x.product, mode: x.mode, qtyText: x.qtyText, unitPrice: x.unitPrice, total: x.total })),
        currency,
        demo: true,
      };
      setProRequests((r) => [req, ...r]);
      setCart({});
      return { ok: true, reference };
    },
    [cartLines, resolveRequestLine, account, incoterm, setCart],
  );

  const sendProgramme = useCallback(
    async (input: Record<string, unknown>) => {
      const reference = `PRG-${Date.now().toString(36).toUpperCase()}`;
      if (!account) return { ok: false, reference };
      const result = await send({
        version: 2,
        type: 'programme',
        reference,
        createdAt: new Date().toISOString(),
        country: account.country ?? '',
        customer: { accountId: account.id, activity: account.type, company: account.company ?? '', contact: account.name, phone: account.phone, email: account.email ?? '', whatsapp: account.whatsapp || account.phone || '' },
        programme: input,
      });
      return { ok: result === 'sent', reference };
    },
    [account],
  );


  const submitMissingProduct = useCallback(
    (opts: { product: string; details: string; name: string; phone: string; email: string }) => {
      const key = opts.product.trim().toLowerCase();
      const duplicate = missingRequests.some(
        (r) => r.product.trim().toLowerCase() === key && r.phone === opts.phone,
      );
      if (!duplicate) {
        const req: MissingProductRequest = {
          id: `req-${Date.now()}`,
          product: opts.product,
          details: opts.details,
          name: opts.name,
          phone: opts.phone,
          email: opts.email,
          country,
          createdAt: new Date().toISOString(),
          // Envoyée à la tour juste en dessous (`type: 'produit_introuvable'`).
          transmitted: true,
        };
        setMissingRequests((r) => [req, ...r]);
        send({
          type: 'produit_introuvable',
          product: opts.product.trim().slice(0, 80),
          country: country ?? '',
          createdAt: req.createdAt,
          customer: { accountId: account?.id ?? null, name: opts.name || account?.name || '', type: account?.type ?? null, company: account?.company ?? '', email: opts.email || account?.email || '', phone: opts.phone || account?.phone || '', whatsapp: account?.whatsapp ?? '' },
        });
      }
      return { ok: true, duplicate };
    },
    [country, missingRequests, account],
  );

  const value: StoreValue = {
    catalog,
    doc,
    loaded: doc !== null,
    visitor,
    setVisitor,
    lang,
    setLang,
    setCountry,
    sendProgramme,
    account,
    isPro,
    country,
    setAccountCountry,
    setAccountWhatsapp,
    createAccount,
    logout,
    favorites,
    toggleFavorite,
    cart,
    cartLines,
    resolveLine: resolveLineBound,
    setQty,
    addToCart,
    cartCount,
    subtotalsByCurrency,
    singleCurrencyTotal,
    promotions,
    promoProgress,
    address,
    setAddress: setAddressState,
    phone,
    setPhone,
    email,
    setEmail,
    incoterm,
    setIncoterm,
    visibleCatalog,
    isVisible,
    formatsFor,
    placeOrder,
    orders,
    tracking,
    proRequests,
    addToRequest,
    resolveRequestLine,
    sendRequest,
    missingRequests,
    submitMissingProduct,
    checkQuantity: checkQuantityRule,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export type { AccountType };
