import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { checkQuantity as checkQuantityRule, round2 } from '../lib/rules';
import { browserCountry, browserLang, newAccountKeys, send, watchCatalog, ORDERS_ENDPOINT, type Lang, type Space, type TowerCatalog } from '../lib/tower';
import { siteCatalog, type SiteCatalog } from '../lib/catalog';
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
  ProRequestStatus,
  Product,
  ProductFormat,
} from '../lib/types';

const STORAGE_KEY = 'tropicaura-web-client-v1';

type Persisted = {
  /** Particulier ou grossiste / importateur : choisi à la première visite, modifiable. */
  visitor: Space | null;
  /** Pays choisi sans compte (le compte, lui, décide). */
  country: string | null;
  lang: Lang;
  account: Account | null;
  favorites: string[];
  cart: Record<string, number>;
  address: Address | null;
  phone: string;
  email: string;
  incoterm: Incoterm;
  orders: Order[];
  proRequests: ProRequest[];
  missingRequests: MissingProductRequest[];
};

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw);
    return {
      visitor: parsed.visitor === 'b2b' || parsed.visitor === 'b2c' ? parsed.visitor : null,
      country: typeof parsed.country === 'string' ? parsed.country : null,
      lang: ['fr', 'en', 'nl', 'ar'].includes(parsed.lang) ? parsed.lang : browserLang(),
      account: parsed.account ?? null,
      favorites: parsed.favorites ?? [],
      cart: parsed.cart ?? {},
      address: parsed.address ?? null,
      phone: parsed.phone ?? '',
      email: parsed.email ?? '',
      incoterm: parsed.incoterm === 'FOB' ? 'FOB' : 'EXW',
      orders: parsed.orders ?? [],
      proRequests: parsed.proRequests ?? [],
      missingRequests: parsed.missingRequests ?? [],
    };
  } catch {
    return {
      visitor: null,
      country: null,
      lang: browserLang(),
      account: null,
      favorites: [],
      cart: {},
      address: null,
      phone: '',
      email: '',
      incoterm: 'EXW',
      orders: [],
      proRequests: [],
      missingRequests: [],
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
  currency: string;
  unitLabel: string;
  noun: [string, string];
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
      image: format.preview ?? format.image ?? product.image,
      price: format.price,
      currency: format.currency ?? 'EUR',
      unitLabel: format.grams ? `${format.grams}\u00a0g` : format.noun[0],
      noun: format.noun,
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
    currency: product.currency,
    unitLabel: product.unitLabel,
    noun: product.noun,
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
  }) => Order;
  orders: Order[];
  advanceOrderDemo: (reference: string) => void;

  proRequests: ProRequest[];
  sendProRequest: (opts: {
    productId: string;
    mode: 'avion' | 'bateau' | null;
    incoterm: Incoterm;
    qty: number;
    qtyText: string;
    note: string;
  }) => ProRequest;
  advanceRequestDemo: (reference: string) => void;

  missingRequests: MissingProductRequest[];
  submitMissingProduct: (opts: { product: string; details: string; name: string; phone: string; email: string }) => {
    ok: boolean;
    duplicate: boolean;
  };

  checkQuantity: typeof checkQuantityRule;
};

const StoreContext = createContext<StoreValue | null>(null);

const PRO_STAGES: ProRequestStatus[] = [
  'interet',
  'contacte',
  'discussion',
  'contrat',
  'preparation',
  'livraison',
  'livree',
];
const ORDER_STAGES: Order['status'][] = ['attente', 'confirmee', 'preparation', 'expediee', 'livree'];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(loadPersisted, []);
  const [visitor, setVisitorState] = useState<Space | null>(initial.visitor);
  const [chosenCountry, setChosenCountry] = useState<string | null>(initial.country);
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [account, setAccount] = useState<Account | null>(initial.account);
  const [favorites, setFavorites] = useState<string[]>(initial.favorites);
  const [cart, setCart] = useState<Record<string, number>>(initial.cart);
  const [address, setAddressState] = useState<Address | null>(initial.address);
  const [phone, setPhone] = useState(initial.phone);
  const [email, setEmail] = useState(initial.email);
  const [incoterm, setIncoterm] = useState<Incoterm>(initial.incoterm);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [proRequests, setProRequests] = useState<ProRequest[]>(initial.proRequests);
  const [missingRequests, setMissingRequests] = useState<MissingProductRequest[]>(initial.missingRequests);

  useEffect(() => {
    const data: Persisted = {
      visitor,
      country: chosenCountry,
      lang,
      account,
      favorites,
      cart,
      address,
      phone,
      email,
      incoterm,
      orders,
      proRequests,
      missingRequests,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [account, favorites, cart, address, phone, email, incoterm, orders, proRequests, missingRequests, visitor, chosenCountry, lang]);

  // Espace : celui du compte s'il y en a un, sinon le choix de la première visite.
  const accountPro = account ? account.type === 'grossiste' || account.type === 'importateur' : null;
  const space: Space = accountPro === null ? (visitor ?? 'b2c') : accountPro ? 'b2b' : 'b2c';
  const isPro = space === 'b2b';
  // Pays : celui du compte (il décide de la devise), sinon celui choisi, sinon celui du navigateur.
  const country = account?.country || chosenCountry || browserCountry();
  const [doc, setDoc] = useState<TowerCatalog | null>(null);
  useEffect(() => watchCatalog(space, country, lang, setDoc), [space, country, lang]);
  const catalog = useMemo(() => siteCatalog(doc), [doc]);
  const setVisitor = useCallback((v: Space) => setVisitorState(v), []);
  const setCountry = useCallback((c: string) => setChosenCountry(c), []);

  const setAccountCountry = useCallback((c: string) => {
    setAccount((a) => (a ? { ...a, country: c } : a));
  }, []);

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
  }, []);

  // La tour n'envoie que ce qui est proposé dans le pays du visiteur.
  const isVisible = useCallback((p: Product) => !!catalog.byId[p.id], [catalog]);
  const formatsFor = useCallback((p: Product) => p.formats ?? [], []);
  const visibleCatalog = catalog.products;

  const setQty = useCallback((lineId: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[lineId];
      else next[lineId] = qty;
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (lineId: string, qty?: number) => {
      const resolved = resolveLine(lineId, catalog.byId);
      if (!resolved) return;
      const startQty = qty ?? resolved.min;
      setCart((c) => ({ ...c, [lineId]: (c[lineId] ?? 0) + startQty }));
    },
    [catalog],
  );

  const cartLines: CartLine[] = useMemo(
    () => Object.entries(cart).map(([id, qty]) => ({ id, qty })),
    [cart],
  );

  const resolveLineBound = useCallback((lineId: string) => resolveLine(lineId, catalog.byId), [catalog]);

  const cartCount = cartLines.length;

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

  const singleCurrencyTotal =
    subtotalsByCurrency.length === 1 ? subtotalsByCurrency[0].amount : null;

  const placeOrder = useCallback(
    (opts: {
      forSelf: boolean;
      address: Address;
      location?: { lat: number; lng: number; accuracy: number } | null;
      locationLink?: string;
      payment: string;
      transport: boolean;
    }): Order => {
      const lines: OrderLine[] = cartLines
        .map((l) => {
          const r = resolveLineBound(l.id);
          if (!r || r.price === null) return null;
          const line: OrderLine = {
            id: l.id,
            productId: r.product.id,
            name: r.name,
            formatLabel: r.formatLabel,
            qty: l.qty,
            qtyText: r.format
              ? `${l.qty}\u00a0${l.qty > 1 ? r.noun[1] : r.noun[0]} (${r.unitLabel})`
              : `${l.qty}\u00a0${r.product.unit === 'kg' ? 'kg' : l.qty > 1 ? r.noun[1] : r.noun[0]}`,
            unitPrice: r.price,
            currency: r.currency,
            lineTotal: round2(r.price * l.qty),
            image: r.image,
          };
          return line;
        })
        .filter((l): l is OrderLine => !!l);

      const totalsByCurrency = subtotalsByCurrency.map((t) => ({ ...t }));
      // Forfait du pays calculé par la tour ; une autre destination : tarif à confirmer (0 ici).
      const t = doc?.resolved.transport;
      const fee = opts.transport && t && t.fee !== null && opts.address.country === doc?.resolved.country ? t.fee : 0;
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
      };
      setOrders((o) => [order, ...o]);
      setCart({});
      // Même envoi que l'application (`type: 'commande'`) : la tour recalcule les totaux.
      send({
        version: 1,
        type: 'commande',
        reference,
        createdAt: order.createdAt,
        currency: lines[0]?.currency ?? 'EUR',
        lines: lines.map((l) => ({ productId: l.id, product: l.formatLabel ? `${l.name} · ${l.formatLabel}` : l.name, quantity: l.qty, unit: l.id.includes(':') ? 'unit' : 'kg', unitNoun: null, unitPrice: l.unitPrice, quantityText: l.qtyText })),
        transportCost: fee,
        payment: opts.payment,
        note: '',
        address: [opts.address.details, opts.address.city].filter(Boolean).join(', '),
        country: opts.address.country,
        forSelf: opts.forSelf,
        ...(opts.locationLink ? { locationLink: opts.locationLink } : null),
        ...(opts.location ? { location: opts.location } : null),
        customer: { accountId: account?.id ?? null, name: account?.name ?? '', email: email || account?.email || '', phone: phone || account?.phone || '' },
      });
      return order;
    },
    [cartLines, resolveLineBound, subtotalsByCurrency, doc, account, email, phone],
  );

  const advanceOrderDemo = useCallback((reference: string) => {
    setOrders((os) =>
      os.map((o) => {
        if (o.reference !== reference) return o;
        const idx = ORDER_STAGES.indexOf(o.status);
        const next = ORDER_STAGES[Math.min(idx + 1, ORDER_STAGES.length - 1)];
        return { ...o, status: next, statusAt: new Date().toISOString() };
      }),
    );
  }, []);

  const sendProRequest = useCallback(
    (opts: {
      productId: string;
      mode: 'avion' | 'bateau' | null;
      incoterm: Incoterm;
      qty: number;
      qtyText: string;
      note: string;
    }): ProRequest => {
      const product = catalog.byId[opts.productId];
      const reference = `PRO-${Date.now().toString(36).toUpperCase()}`;
      const req: ProRequest = {
        reference,
        createdAt: new Date().toISOString(),
        productId: opts.productId,
        productName: product?.name ?? opts.productId,
        mode: opts.mode,
        incoterm: opts.incoterm,
        qty: opts.qty,
        qtyText: opts.qtyText,
        status: 'interet',
        statusAt: new Date().toISOString(),
        note: opts.note,
        demo: true,
      };
      setProRequests((r) => [req, ...r]);
      setCart({});
      // Même envoi que l'application (`type: 'demande_professionnelle'`), dans la devise du pays.
      send({
        version: 2,
        type: 'demande_professionnelle',
        reference,
        createdAt: req.createdAt,
        incoterm: opts.incoterm,
        currency: product?.currency ?? 'EUR',
        lines: [{ productId: opts.productId, product: product?.name ?? opts.productId, mode: opts.mode, quantity: opts.qty, unit: opts.mode === 'bateau' ? 'conteneur' : 'kg', quantityKg: opts.mode === 'bateau' ? null : opts.qty, unitPrice: null, total: null }],
        estimatedTotal: 0,
        unpricedLines: 1,
        customer: { accountId: account?.id ?? null, activity: account?.type ?? null, company: account?.company ?? '', contact: account?.name ?? '', phone: account?.phone ?? '', email: account?.email ?? '', whatsapp: account?.whatsapp ?? '' },
        destination: account?.country ?? '',
        note: opts.note,
      });
      return req;
    },
    [catalog, account],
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
        customer: { accountId: account.id, activity: account.type, company: account.company ?? '', contact: account.name, phone: account.phone, email: account.email ?? '', whatsapp: account.whatsapp ?? '' },
        programme: input,
      });
      return { ok: result === 'sent', reference };
    },
    [account],
  );

  const advanceRequestDemo = useCallback((reference: string) => {
    setProRequests((rs) =>
      rs.map((r) => {
        if (r.reference !== reference) return r;
        const idx = PRO_STAGES.indexOf(r.status);
        const next = PRO_STAGES[Math.min(idx + 1, PRO_STAGES.length - 1)];
        return { ...r, status: next, statusAt: new Date().toISOString() };
      }),
    );
  }, []);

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
          // TEAM_ENDPOINT est null (voir lib/control.ts) : la demande est enregistrée sur
          // cet appareil, elle n'est PAS transmise à une équipe réelle.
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
    advanceOrderDemo,
    proRequests,
    sendProRequest,
    advanceRequestDemo,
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
