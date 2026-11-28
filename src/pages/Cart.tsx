import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { Header } from '../components/Header';
import { Stepper } from '../components/Stepper';
import { EmptyState } from '../components/EmptyState';
import { BumpText } from '../components/BumpText';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { money, qtyLabel } from '../lib/format';
import { cartLineVariants, pressTap } from '../lib/motion';

export function Cart() {
  const { cartLines, resolveLine, setQty, subtotalsByCurrency, singleCurrencyTotal, isPro } = useStore();
  const toast = useToast();
  const navigate = useNavigate();

  if (isPro) {
    navigate('/commandes', { replace: true });
    return null;
  }

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 lg:max-w-[1280px] lg:px-8 lg:pb-16 lg:pt-10">
        <h1 className="font-display text-3xl text-fg">
          Mon <span className="text-leaf">panier</span>
        </h1>
        {cartLines.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<ShoppingBag size={40} />}
              title="Votre panier est vide"
              body="Un kilo de pommes, une botte de carottes, un bouquet de basilic : commencez par ce qui vous fait envie."
              cta="Parcourir l'étal"
              onPress={() => navigate('/')}
            />
          </div>
        ) : (
          // Ordinateur : la liste à gauche (8 colonnes), le récapitulatif collant à droite (380 px).
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
            <div className="mt-6 space-y-3">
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
                    className="flex items-center gap-4 rounded-card border border-line bg-surface p-3"
                  >
                    <Link to={`/produit/${r.product.id}`} className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                      <div className="absolute h-14 w-14 rounded-full opacity-60 blur-xl" style={{ backgroundColor: r.product.tint }} />
                      <img src={r.image} alt="" className="relative h-16 w-16 object-contain" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-bold text-fg">{r.name}</p>
                          <p className="truncate text-xs text-fg-faint">
                            {r.formatLabel ? `${r.formatLabel} · ` : ''}
                            {r.price !== null ? money(r.price, r.currency) : 'Prix à compléter'}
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
                    <motion.button
                      {...pressTap}
                      onClick={() => setQty(line.id, 0)}
                      aria-label={`Retirer ${r.name} du panier`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-fg-faint hover:text-danger"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  </motion.div>
                );
              })}
              </AnimatePresence>
            </div>

            <div className="mt-6 rounded-card border border-line bg-surface p-5 lg:sticky lg:top-[100px] lg:p-6 lg:backdrop-blur-xl">
              {subtotalsByCurrency.map((t) => (
                <div key={t.currency} className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-fg-dim">
                    Sous-total{subtotalsByCurrency.length > 1 ? ` · ${t.currency}` : ''}
                  </span>
                  <BumpText className="tabular-nums text-2xl font-extrabold text-fg" value={money(t.amount, t.currency)} />
                </div>
              ))}
              <p className="mt-2 text-xs text-fg-faint">Avec ou sans transport : vous choisissez à l'étape suivante.</p>
              <motion.button
                {...pressTap}
                onClick={() => navigate('/commander')}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3.5 text-sm font-extrabold text-on-leaf hover:brightness-110"
              >
                Commander
                {singleCurrencyTotal !== null && <span>· {money(singleCurrencyTotal, subtotalsByCurrency[0]?.currency)}</span>}
              </motion.button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
