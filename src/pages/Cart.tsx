import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Stepper } from '../components/Stepper';
import { EmptyState } from '../components/EmptyState';
import { PromoProgressRow, WasPrice } from '../components/PromoBits';
import { BumpText } from '../components/BumpText';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { money, unitTiny, qtyLabel } from '../lib/format';
import { cartLineVariants, pressTap } from '../lib/motion';

export function Cart() {
  const { cartLines, resolveLine, setQty, subtotalsByCurrency, singleCurrencyTotal, isPro, account, promoProgress, doc } = useStore();
  const progress = cartLines.length > 0 ? promoProgress() : [];
  const toast = useToast();
  const navigate = useNavigate();

  // Les pros n'ont pas de panier : leurs demandes se suivent dans « Mes demandes ».
  if (isPro) return <Navigate to="/commandes" replace />;

  return (
    <PageShell scene="panier" title="Mon panier">
        {cartLines.length === 0 ? (
          <div>
            <EmptyState
              icon={<ShoppingBag size={40} />}
              title="Votre panier est vide"
              body="Un kilo de pommes, une botte de carottes, un bouquet de basilic : commencez par ce qui vous fait envie."
              cta="Parcourir l'étal"
              onPress={() => navigate('/')}
            />
          </div>
        ) : (
          // La liste à gauche, le récapitulatif collant à droite (380 px).
          <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10">
            <div className="space-y-3">
              <AnimatePresence initial={false}>
              {cartLines.map((line) => {
                const r = resolveLine(line.id);
                if (!r) return null;
                const atMin = line.qty <= r.min;
                return (
                  <motion.div
                    key={line.id}
                    layout
                    variants={cartLineVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className="flex items-center gap-5 rounded-card border border-line bg-surface p-4"
                  >
                    <Link to={r.product.box ? `/box/${r.product.id}` : `/produit/${r.product.id}`} aria-label={r.name} className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                      <div className="absolute h-16 w-16 rounded-full opacity-60 blur-xl" style={{ backgroundColor: r.product.tint }} />
                      <img src={r.image} alt="" className={`relative h-20 w-20 ${r.product.box ? 'rounded-2xl object-cover' : 'object-contain'}`} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[17px] font-bold text-fg">{r.name}</p>
                          <p className="truncate text-[15px] text-fg-faint">
                            {r.formatLabel ? `${r.formatLabel} · ` : ''}
                            {r.price !== null ? `${money(r.price, r.currency)}${r.formatLabel ? '' : ` ${unitTiny(r.product)}`}` : 'Prix à compléter'}{' '}
                            <WasPrice was={r.was} currency={r.currency} />
                          </p>
                        </div>
                        {r.price !== null && (
                          <BumpText
                            className="tabular-nums shrink-0 font-extrabold text-fg"
                            value={money(r.price * line.qty, r.currency)}
                          />
                        )}
                      </div>
                      <div className="mt-2">
                        <Stepper
                          compact
                          label={qtyLabel({ unit: r.product.unit, noun: r.noun }, line.qty)}
                          minusRemoves={atMin}
                          canPlus={line.qty < r.max}
                          onMinus={() => {
                            if (atMin) {
                              setQty(line.id, 0);
                              toast(`${r.name} retiré du panier`, {
                                icon: 'trash',
                                action: { label: 'Annuler', onPress: () => setQty(line.id, line.qty) },
                              });
                            } else {
                              setQty(line.id, Math.round((line.qty - r.step) * 100) / 100);
                            }
                          }}
                          onPlus={() => setQty(line.id, Math.round((line.qty + r.step) * 100) / 100)}
                        />
                      </div>
                    </div>
                    {/* Une seule façon de retirer une ligne : « − » au minimum devient une corbeille, avec « Annuler ». */}
                  </motion.div>
                );
              })}
              </AnimatePresence>
              {progress.map((x) => (
                <PromoProgressRow key={x.promo.id} x={x} currency={doc?.resolved.currency ?? 'EUR'} />
              ))}
            </div>

            <aside aria-label="Récapitulatif" className="sticky top-[100px] rounded-card border border-line bg-surface p-7 backdrop-blur-xl">
              <h2 className="mb-4 font-display text-[24px] text-fg">Récapitulatif</h2>
              {subtotalsByCurrency.map((t) => (
                <div key={t.currency} className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-fg-dim">
                    Sous-total{subtotalsByCurrency.length > 1 ? ` · ${t.currency}` : ''}
                  </span>
                  <BumpText className="tabular-nums text-2xl font-extrabold text-fg" value={money(t.amount, t.currency)} />
                </div>
              ))}
              <p className="mt-3 text-[15px] text-fg-faint">Avec ou sans transport : vous choisissez à l'étape suivante.</p>
              <motion.button
                {...pressTap}
                // Commander demande un compte, comme dans l'application : c'est lui qui permet de suivre la commande.
                onClick={() => navigate(account ? '/commander' : '/compte')}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-4 text-[16px] font-extrabold text-on-leaf hover:brightness-110"
              >
                {account ? 'Commander' : 'Créer mon compte pour commander'}
                {account && singleCurrencyTotal !== null && <span>· {money(singleCurrencyTotal, subtotalsByCurrency[0]?.currency)}</span>}
              </motion.button>
            </aside>
          </div>
        )}
    </PageShell>
  );
}
