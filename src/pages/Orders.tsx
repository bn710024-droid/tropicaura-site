import { Link } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import { Header } from '../components/Header';
import { EmptyState } from '../components/EmptyState';
import { Pill } from '../components/Badge';
import { useStore } from '../store/StoreContext';
import { money } from '../lib/format';
import type { Order, ProRequest } from '../lib/types';

const ORDER_LABEL: Record<Order['status'], string> = {
  attente: 'En validation',
  confirmee: 'Confirmée',
  preparation: 'En préparation',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
};

const PRO_LABEL: Record<ProRequest['status'], string> = {
  interet: 'Intérêt envoyé',
  contacte: 'Contacté',
  discussion: 'En discussion',
  contrat: 'Contrat conclu',
  preparation: 'En préparation',
  livraison: 'En livraison',
  livree: 'Livrée',
  annulee: 'Sans suite',
};

export function Orders() {
  const { isPro, orders, proRequests, advanceOrderDemo, advanceRequestDemo } = useStore();

  if (isPro) {
    return (
      <>
        <Header />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 lg:pb-16">
          <h1 className="font-display text-3xl text-fg">
            Mes <span className="text-leaf">demandes</span>
          </h1>
          {proRequests.length === 0 ? (
            <div className="mt-6">
              <EmptyState icon={<Receipt size={40} />} title="Aucune demande envoyée" body="Vos demandes professionnelles (avion ou bateau) apparaîtront ici." />
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {proRequests.map((r) => (
                <div key={r.reference} className="rounded-card border border-line bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-fg">{r.productName}</p>
                    <Pill tone={r.status === 'livree' ? 'leaf' : 'default'}>{PRO_LABEL[r.status]}</Pill>
                  </div>
                  <p className="mt-1 text-sm text-fg-dim">
                    {r.mode === 'avion' ? 'Avion' : r.mode === 'bateau' ? 'Bateau' : 'Standard'} · {r.qtyText} · {r.incoterm}
                  </p>
                  <p className="mt-1 text-xs text-fg-faint">Référence {r.reference}</p>
                  <button
                    onClick={() => advanceRequestDemo(r.reference)}
                    className="press mt-3 rounded-full border border-line px-3 py-1.5 text-xs font-bold text-fg-dim"
                  >
                    Mode test : étape suivante
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 lg:pb-16">
        <h1 className="font-display text-3xl text-fg">
          Mes <span className="text-leaf">commandes</span>
        </h1>
        {orders.length === 0 ? (
          <div className="mt-6">
            <EmptyState icon={<Receipt size={40} />} title="Aucune commande" body="Vos commandes passées apparaîtront ici, avec leur suivi." />
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {orders.map((o) => (
              <Link key={o.reference} to={`/commande/${o.reference}`} className="card-hover block rounded-card border border-line bg-surface p-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-fg">Commande {o.reference}</p>
                  <Pill tone={o.status === 'livree' ? 'leaf' : 'default'}>{ORDER_LABEL[o.status]}</Pill>
                </div>
                <p className="mt-1 text-sm text-fg-dim">
                  {o.lines.length} article{o.lines.length > 1 ? 's' : ''} ·{' '}
                  {o.totalsByCurrency.map((t) => money(t.amount, t.currency)).join(' + ')}
                </p>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    advanceOrderDemo(o.reference);
                  }}
                  className="press mt-3 rounded-full border border-line px-3 py-1.5 text-xs font-bold text-fg-dim"
                >
                  Mode test : étape suivante
                </button>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
