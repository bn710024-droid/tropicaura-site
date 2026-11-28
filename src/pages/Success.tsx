import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Header } from '../components/Header';
import { useStore } from '../store/StoreContext';
import { money } from '../lib/format';

export function Success() {
  const { reference = '' } = useParams();
  const { orders } = useStore();
  const order = orders.find((o) => o.reference === reference);

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center px-4 pb-28 pt-12 text-center lg:pb-16">
        <CheckCircle2 size={56} className="text-leaf" />
        <h1 className="mt-4 font-display text-3xl text-fg">Commande enregistrée</h1>
        {order ? (
          <>
            <p className="mt-2 text-fg-dim">
              Référence <span className="font-bold text-fg">{order.reference}</span>
            </p>
            <div className="mt-6 w-full space-y-2 rounded-card border border-line bg-surface p-5 text-left">
              {order.lines.map((l) => (
                <div key={l.id} className="flex items-center justify-between text-sm">
                  <span className="text-fg-dim">
                    {l.qtyText} · {l.name}
                    {l.formatLabel ? ` (${l.formatLabel})` : ''}
                  </span>
                  <span className="tabular-nums font-bold text-fg">{money(l.lineTotal, l.currency)}</span>
                </div>
              ))}
              <div className="border-t border-line pt-2">
                {order.totalsByCurrency.map((t) => (
                  <div key={t.currency} className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-fg-dim">Total</span>
                    <span className="tabular-nums text-xl font-extrabold text-fg">{money(t.amount, t.currency)}</span>
                  </div>
                ))}
              </div>
            </div>
            {order.country === 'SN' && (
              <p className="mt-4 rounded-xl border border-line bg-surface p-4 text-sm text-fg-dim">
                {order.location
                  ? 'Votre position a été enregistrée avec la commande pour le livreur.'
                  : 'Votre adresse et votre numéro ont été enregistrés : le livreur vous appellera.'}
                {' '}Pas de suivi en temps réel promis sur cette version de démonstration.
              </p>
            )}
            <p className="mt-3 text-xs text-fg-faint">
              Démonstration : cette commande reste enregistrée sur cet appareil ; aucun paiement n'a réellement été
              encaissé et aucune équipe n'a reçu cette commande (TEAM_ENDPOINT non connecté).
            </p>
          </>
        ) : (
          <p className="mt-2 text-fg-dim">Commande introuvable sur cet appareil.</p>
        )}
        <Link to="/commandes" className="press mt-6 rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf">
          Voir mes commandes
        </Link>
      </main>
    </>
  );
}
