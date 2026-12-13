import { Link, useNavigate, useParams } from 'react-router-dom';
import { IoChevronForward } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { Countdown } from '../components/PromoBits';
import { boxAmount, boxWeight, type BoxItem } from '../lib/box';
import { money } from '../lib/format';
import { useStore } from '../store/StoreContext';

/** Un produit de la box : cliquer montre sa fiche en simple lecture. */
function Item({ item, boxId }: { item: BoxItem; boxId: string }) {
  const { catalog } = useStore();
  const p = catalog.byId[item.productId];
  const inner = (
    <>
      <span className="grid h-[72px] w-[72px] shrink-0 place-items-center">{p && <img src={p.image} alt="" className="max-h-[68px] max-w-[68px] object-contain" />}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[18px] font-bold text-fg">{p?.name ?? item.name}</span>
        {p && <span className="block truncate text-[15px] text-fg-faint">{[p.variety, p.origin].filter(Boolean).join(' · ')}</span>}
      </span>
      <span className="shrink-0 text-[18px] font-extrabold tabular-nums text-fg">{boxAmount(item)}</span>
      {p && <IoChevronForward size={18} className="shrink-0 text-fg-faint transition-transform group-hover:translate-x-1" />}
    </>
  );
  const cls = 'group flex min-h-[92px] items-center gap-5 px-5 py-2';
  return <li>{p ? <Link to={`/produit/${p.id}?box=${boxId}`} className={`${cls} transition-colors hover:bg-white/[0.05]`}>{inner}</Link> : <div className={cls}>{inner}</div>}</li>;
}

/** La page d'une box : ce qu'elle contient, son prix, « Commander ». Elle vit autant que son annonce. */
export function BoxPage() {
  const { id = '' } = useParams();
  const { catalog, cart, addToCart, doc, account } = useStore();
  const navigate = useNavigate();
  const p = catalog.byId[id];
  if (!p?.box) {
    return (
      <PageShell poster scene="marche" title={doc ? 'Box terminée' : 'Chargement…'} lead={doc ? 'Cette box n’est plus proposée. D’autres arrivent : gardez un œil sur le marché.' : undefined}>
        {doc && <button type="button" onClick={() => navigate('/')} className="press rounded-full bg-leaf px-6 py-3.5 text-[16px] font-extrabold text-on-leaf">Retour au marché</button>}
      </PageShell>
    );
  }
  const { items, details } = p.box;
  const weight = boxWeight(items);
  // « Commander » : cette box seulement ; le reste du panier attend. Sans compte, il faut d'abord en créer un.
  const order = () => {
    if (!cart[p.id]) addToCart(p.id, 1);
    navigate(account ? `/commander?box=${p.id}` : '/compte');
  };
  return (
    <PageShell poster scene="marche" sceneImage={p.image} title={p.name} lead={p.boxText || undefined}>
      <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10">
        <section>
          <div className="flex items-end justify-between">
            <h2 className="font-display text-[30px] text-fg">Dans la box</h2>
            <span className="on-scene text-[14px] font-bold text-fg-dim">
              {items.length} produit{items.length > 1 ? 's' : ''}{weight ? ` · ${weight}` : ''}
            </span>
          </div>
          <ul className="mt-5 divide-y divide-line overflow-hidden rounded-card border border-line bg-[rgba(17,21,14,0.9)]">
            {items.map((i) => <Item key={i.productId} item={i} boxId={p.id} />)}
          </ul>
        </section>
        <aside className="sticky top-[100px] rounded-card border border-line bg-[rgba(17,21,14,0.94)] p-7">
          <p className="text-[15px] font-semibold text-fg-dim">La box complète</p>
          <p className="mt-1 text-[38px] font-extrabold leading-tight tabular-nums text-fg">{money(p.price, p.currency)}</p>
          {p.boxEnds && <div className="mt-2"><Countdown endsAt={p.boxEnds} color="var(--color-leaf)" /></div>}
          {details && <p className="mt-4 text-[16px] leading-[1.6] text-fg-dim">{details}</p>}
          <button type="button" onClick={order} className="press mt-6 h-14 w-full rounded-full bg-leaf text-[17px] font-extrabold text-on-leaf">Commander</button>
          <p className="mt-3 text-center text-[14px] text-fg-faint">Livraison choisie à l’étape suivante.</p>
        </aside>
      </div>
    </PageShell>
  );
}
