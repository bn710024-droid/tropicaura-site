import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, Plus, Star } from 'lucide-react';
import { Header } from '../components/Header';
import { ProductHero } from '../components/ProductHero';
import { SeasonCalendar } from '../components/SeasonCalendar';
import { Stepper } from '../components/Stepper';
import { FormatPicker } from '../components/FormatPicker';
import { OfferPicker } from '../components/OfferPicker';
import { DemoBadge, Pill } from '../components/Badge';
import { BumpText } from '../components/BumpText';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { priceText, qtyLabel, unitTiny } from '../lib/format';
import { pageVariants, springSnap } from '../lib/motion';
import { ProductDesktop } from './ProductDesktop';
import { Page } from '../components/stage/Page';
import { useDesktop } from '../lib/useDesktop';
import { useT } from '../i18n';
import { unitLabelOf } from '../lib/sharedWords';

export function ProductPage() {
  const { id = '' } = useParams();
  // Ouverte depuis une box : simple lecture, seulement les produits de la box.
  const boxId = useSearchParams()[0].get('box') ?? undefined;
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useT();
  const { isPro, favorites, toggleFavorite, formatsFor, isVisible, cart, setQty, addToCart, incoterm, setIncoterm, catalog, loaded } =
    useStore();

  const product = catalog.byId[id];
  // Ordinateur (≥ 1024 px) : la fiche en grand (arc, titre animé, dégradé de la teinte).
  const desktop = useDesktop();
  const [formatId, setFormatId] = useState<string | null>(null);
  const [offerIndex, setOfferIndex] = useState(0);
  const [proQty, setProQty] = useState(0);

  const formats = useMemo(() => (product ? formatsFor(product) : []), [product, formatsFor]);
  // Produit emballé : ouvert sur son emballage par défaut (le premier, choisi par la tour).
  const selectedFormat = formats.find((f) => f.id === formatId) ?? (product?.packed ? (formats[0] ?? null) : null);

  // Synchronisation : au choix d'un format ou au retour au produit initial, la fiche remonte
  // doucement en haut pour montrer l'aperçu mis à jour (photo, prix, description) — comme le
  // comportement de remontée automatique de l'application de référence.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, formatId]);

  const siblings = useMemo(
    () => (product ? catalog.products.filter((p) => p.category === product.category && isVisible(p)) : []),
    [product, isVisible],
  );
  const idx = siblings.findIndex((p) => p.id === id);
  const prevSibling = siblings.length > 1 ? siblings[(idx - 1 + siblings.length) % siblings.length] : null;
  const nextSibling = siblings.length > 1 ? siblings[(idx + 1) % siblings.length] : null;

  // Catalogue pas encore reçu de la tour : on attend, sans annoncer « introuvable ».
  if (!loaded) return <div className="min-h-dvh" aria-busy="true" />;
  if (desktop && product && isVisible(product)) {
    return (
      // Fiche : arrive en rideau par la droite, repart à droite au retour (components/stage/Page.tsx).
      <Page className="bg-bg">
        <ProductDesktop productId={product.id} boxId={boxId} />
      </Page>
    );
  }
  if (!product || !isVisible(product)) {
    return (
      <>
        <Header />
        <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
          <h1 className="font-display text-2xl text-fg">{t.product.notFound.title}</h1>
          <p className="mt-2 text-sm text-fg-dim">
            {t.product.notFound.text}
          </p>
          <Link to="/" className="press mt-6 rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf">
            {t.product.notFound.cta}
          </Link>
        </main>
      </>
    );
  }

  const fav = favorites.includes(product.id);
  const lineId = selectedFormat ? `${product.id}:${selectedFormat.id}` : product.id;
  const qty = cart[lineId] ?? 0;
  const min = selectedFormat ? selectedFormat.min ?? 1 : product.min ?? product.step;
  const step = selectedFormat ? selectedFormat.step ?? 1 : product.step;
  const max = selectedFormat ? selectedFormat.max ?? 999 : product.max ?? (product.unit === 'kg' ? 200 : 60);
  const price = selectedFormat ? selectedFormat.price : product.price;
  const image = selectedFormat?.preview || selectedFormat?.image || product.image;
  const description = selectedFormat?.description || product.description;
  const total = price !== null ? Math.round(price * Math.max(qty, min) * 100) / 100 : null;

  const goto = (dir: 1 | -1) => {
    if (siblings.length < 2) return;
    const next = siblings[(idx + dir + siblings.length) % siblings.length];
    setFormatId(null);
    navigate(`/produit/${next.id}`);
  };

  const onFav = () => {
    const added = toggleFavorite(product.id);
    toast(added ? t.product.favAdded : t.product.favRemoved, { icon: 'heart' });
  };

  const onAddToCart = () => {
    if (price === null) return;
    addToCart(lineId, Math.max(qty, min));
    toast(t.product.addedToCart(`${product.name}${selectedFormat ? ` · ${selectedFormat.label}` : ''}`), {
      icon: 'check',
      action: { label: t.product.seeCart, onPress: () => navigate('/panier') },
    });
  };

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="hidden lg:block">
        <Header />
      </div>
      {/* Fin de fiche toujours au-dessus du quai (téléphone) : rien n'est recouvert. */}
      <main className="mx-auto w-full max-w-5xl flex-1 pb-[150px] lg:px-8 lg:pb-16 lg:pt-4">
        <ProductHero
          image={image}
          product={product}
          index={Math.max(idx, 0)}
          total={siblings.length}
          prev={prevSibling}
          next={nextSibling}
          fav={fav}
          isPro={isPro}
          onBack={() => navigate(-1)}
          onFav={onFav}
          onCart={() => navigate(isPro ? '/commandes' : '/panier')}
          onGoPrev={() => goto(-1)}
          onGoNext={() => goto(1)}
        />

        <div className="px-4 lg:px-0">
          <div className="mt-5 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {product.bio && <Pill tone="leaf">{t.product.bio}</Pill>}
                  <Pill>{catalog.categories.find((c) => c.id === product.category)?.label ?? ''}</Pill>
                  {product.demo && <Pill tone="star">{t.product.demo}</Pill>}
                </div>

                <div className="mt-2 flex items-start justify-between gap-3">
                  <h1 className="font-display text-3xl text-fg">{product.name}</h1>
                  {product.rating > 0 && (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-star-wash px-2.5 py-1 text-sm font-extrabold text-star">
                      <Star size={14} className="fill-star text-star" /> {product.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <p className="text-fg-dim">
                  {product.variety} · {product.origin}
                </p>

                <div className="mt-3 flex items-end justify-between gap-3">
                  <p className="tabular-nums font-display text-2xl text-fg">
                    {priceText(product)}
                    <span className="ms-1 font-sans text-sm font-semibold text-fg-faint">{unitLabelOf(product.unitLabel)}</span>
                  </p>
                  {product.reviews > 0 && (
                    <span className="shrink-0 text-xs font-semibold text-fg-faint">{t.product.reviews(product.reviews)}</span>
                  )}
                </div>
              </div>

              <p className="whitespace-pre-line leading-relaxed text-fg-dim">{description}</p>
              {product.tip && (
                <p className="flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-sm text-fg-dim">
                  <Leaf size={16} className="mt-0.5 shrink-0 text-leaf" /> {product.tip}
                </p>
              )}

              {!isPro && formats.length > 0 && (
                <FormatPicker product={product} formats={formats} selected={selectedFormat} onSelect={setFormatId} />
              )}

              {product.demo && <DemoBadge />}

              {isPro && (
                (product.wholesale?.length ?? 0) > 0 ? (
                  <OfferPicker
                    product={product}
                    incoterm={incoterm}
                    onIncoterm={setIncoterm}
                    qty={proQty || (product.wholesale![offerIndex].mode === 'bateau' ? 1 : 500)}
                    onQty={setProQty}
                    offerIndex={offerIndex}
                    onOfferIndex={(i) => {
                      setOfferIndex(i);
                      setProQty(0);
                    }}
                  />
                ) : (
                  <p className="rounded-xl border border-line bg-surface p-4 text-sm text-fg-dim">
                    {t.product.notForPros}
                  </p>
                )
              )}
            </div>

            <div className="space-y-5 lg:pt-1">
              <SeasonCalendar season={product.season} tint={product.tint} />

              {siblings.length > 1 && (
                <section>
                  <h2 className="font-display text-lg text-fg">{t.product.sameAisle}</h2>
                  <div className="no-scrollbar mt-3 flex gap-5 overflow-x-auto pb-1">
                    {siblings
                      .filter((p) => p.id !== product.id)
                      .slice(0, 8)
                      .map((p) => (
                        <Link
                          key={p.id}
                          to={`/produit/${p.id}`}
                          onClick={() => setFormatId(null)}
                          className="flex w-24 shrink-0 flex-col items-center gap-2 text-center"
                        >
                          <span className="relative flex h-20 w-20 items-center justify-center">
                            <span
                              className="absolute h-14 w-14 rounded-full opacity-60 blur-xl"
                              style={{ backgroundColor: p.tint }}
                              aria-hidden
                            />
                            <img src={p.image} alt="" className="relative h-16 w-16 object-contain" />
                          </span>
                          <span className="w-full truncate text-sm font-bold text-fg">{p.name}</span>
                          <span className="w-full truncate text-xs text-fg-faint">
                            {priceText(p)} {unitTiny(p)}
                          </span>
                        </Link>
                      ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      {!isPro && (
        <div className="fixed inset-x-0 bottom-0 z-30 lg:static lg:bottom-auto lg:z-auto">
          <span aria-hidden className="pointer-events-none absolute inset-x-0 -top-10 bottom-0 bg-gradient-to-t from-bg via-bg/95 to-transparent lg:hidden" />
          <div className="relative mx-auto max-w-5xl px-4 lg:px-8 lg:pb-0" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 10px)' }}>
            {/* Quai de l'application : quantité, total, Ajouter — sur une ligne, sans rien couper. */}
            <div className="flex items-center gap-2 lg:gap-3">
              <div className="contents">
                <div className="shrink-0">
                  <p className="text-xs font-semibold text-fg-faint">{t.product.quantity}</p>
                  <div className="mt-1.5">
                    <Stepper
                      label={qtyLabel({ unit: product.unit, noun: selectedFormat?.noun ?? product.noun }, Math.max(qty, min))}
                      onMinus={() => setQty(lineId, Math.max(0, qty - step))}
                      onPlus={() => setQty(lineId, Math.max(qty, min) + step > max ? max : Math.max(qty, min) + step)}
                      minusRemoves={qty <= min}
                      canPlus={qty < max}
                    />
                  </div>
                </div>
                <div className="min-w-0 flex-1 rounded-2xl border border-line bg-surface px-3 py-2 text-end">
                  <p className="text-xs font-semibold text-fg-faint">{t.product.total}</p>
                  <BumpText
                    as="p"
                    ariaLive="polite"
                    className="tabular-nums font-display text-xl text-fg"
                    value={total === null ? t.product.toComplete : priceText({ ...product, price: total })}
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                transition={springSnap}
                onClick={onAddToCart}
                disabled={price === null}
                aria-label={t.product.addToCartNamed(product.name)}
                className="flex shrink-0 items-center gap-2 self-center rounded-full bg-gradient-to-b from-[#BDE365] to-[#86B833] py-2 ps-2 pe-4 text-on-leaf shadow-[0_10px_28px_rgba(0,0,0,0.5)] disabled:opacity-40"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/10">
                  <Plus size={20} />
                </span>
                <span className="whitespace-nowrap text-[15px] font-extrabold">{t.product.add}</span>
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
