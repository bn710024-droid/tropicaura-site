import { useNavigate, useParams } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Countdown, PromoProgressRow } from '../components/PromoBits';
import { ShelfCard } from '../components/desktop/ShelfCard';
import { useQuickAdd } from '../components/desktop/useQuickAdd';
import { money } from '../lib/format';
import { promoPhoto } from '../lib/heroSlides';
import { kickerOf, promoProducts } from '../lib/promos';
import { promoRule, themeOf } from '../lib/promotions';
import { useStore } from '../store/StoreContext';

/** La page d'une promotion : sa règle, son compte à rebours, et les produits concernés. */
export function PromoPage() {
  const { id = '' } = useParams();
  const { promotions, promoProgress, catalog, doc, favorites, toggleFavorite, cartLines } = useStore();
  const navigate = useNavigate();
  const add = useQuickAdd();
  const promo = promotions.find((p) => p.id === id);

  if (!promo) {
    return (
      <PageShell poster scene="marche" title={doc ? 'Offre terminée' : 'Chargement…'} lead={doc ? 'Les prix normaux sont revenus. D’autres offres arrivent : gardez un œil sur le marché.' : undefined}>
        {doc && <button type="button" onClick={() => navigate('/')} className="press rounded-full bg-leaf px-6 py-3.5 text-[16px] font-extrabold text-on-leaf">Retour au marché</button>}
      </PageShell>
    );
  }
  const t = themeOf(promo.theme);
  const currency = doc?.resolved.currency ?? 'EUR';
  const list = promoProducts(promo, catalog.products);
  const progress = cartLines.length > 0 ? promoProgress().find((x) => x.promo.id === id) : undefined;
  const gift = promo.gift ? catalog.byId[promo.gift.productId] : undefined;
  const giftImage = gift ? (gift.formats?.find((f) => f.id === promo.gift?.formatId)?.preview ?? gift.image) : null;
  return (
    <PageShell poster scene="marche" sceneImage={promoPhoto(promo)} title={<><span className="mb-2 block text-[17px] font-bold leading-none" style={{ color: t.accent, letterSpacing: '0.1em' }}>{kickerOf(promo)}</span>{promo.name}</>} lead={promo.body || undefined}>
      <div className="flex items-center gap-8 rounded-card border bg-[rgba(17,21,14,0.86)] p-7" style={{ borderColor: `${t.accent}55` }}>
        {giftImage && <img src={giftImage} alt="" className="h-24 w-24 shrink-0 object-contain" />}
        <div className="min-w-0 flex-1">
          <p className="text-[22px] font-bold leading-[1.35] text-fg">{promoRule(promo, currency, money)}</p>
          {promo.kind !== 'remise' && (
            <p className="mt-1 text-[15px] text-fg-dim">
              {promo.kind === 'cadeau' ? 'Un cadeau par commande, joint à votre colis. ' : ''}
              {promo.includePromos ? '' : 'Les produits déjà en remise ne comptent pas.'}
            </p>
          )}
        </div>
        <Countdown endsAt={promo.endsAt} color={t.accent} />
      </div>
      {progress && <div className="mt-4"><PromoProgressRow x={progress} currency={currency} /></div>}
      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-[30px] text-fg">{promo.kind === 'remise' ? 'Les produits en offre' : 'Les produits qui comptent'}</h2>
          <span className="on-scene text-[14px] font-bold text-fg-dim">{list.length} produit{list.length > 1 ? 's' : ''}</span>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-x-5 gap-y-2 xl:grid-cols-5">
          {list.map((p, i) => <ShelfCard key={p.id} p={p} index={i} isPro={false} fav={favorites.includes(p.id)} onOpen={() => navigate(`/produit/${p.id}`)} onFav={() => toggleFavorite(p.id)} onAdd={(source) => add(p, source)} />)}
        </div>
      </section>
    </PageShell>
  );
}
