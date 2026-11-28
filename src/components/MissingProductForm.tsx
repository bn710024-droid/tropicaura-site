import { useState } from 'react';
import { Send } from 'lucide-react';
import { useStore } from '../store/StoreContext';

export function MissingProductForm({ defaultProduct = '' }: { defaultProduct?: string }) {
  const { submitMissingProduct, account, phone: savedPhone, email: savedEmail } = useStore();
  const [product, setProduct] = useState(defaultProduct);
  const [name, setName] = useState(account?.name ?? '');
  const [phone, setPhone] = useState(account?.phone ?? savedPhone ?? '');
  const [email, setEmail] = useState(account?.email ?? savedEmail ?? '');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState<{ duplicate: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (sent) {
    return (
      <div className="rounded-card border border-leaf/40 bg-leaf-wash/40 p-5 text-center">
        <p className="font-bold text-fg">Merci, c'est noté.</p>
        <p className="mt-1 text-sm text-fg-dim">
          {sent.duplicate
            ? 'Vous aviez déjà demandé ce produit : nous l’avons bien en mémoire.'
            : 'Votre demande a été enregistrée sur cet appareil.'}{' '}
          Comme aucun service de transmission n'est connecté sur cette version de démonstration
          (TEAM_ENDPOINT non configuré), elle n'est pas encore envoyée à une équipe réelle — c'est
          la connexion à la tour de contrôle qui l'activera.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!product.trim()) {
          setError('Indiquez le nom du produit recherché.');
          return;
        }
        if (!phone.trim() && !email.trim()) {
          setError('Indiquez un numéro ou un e-mail pour être recontacté.');
          return;
        }
        setError(null);
        const result = submitMissingProduct({ product, details, name, phone, email });
        setSent(result);
      }}
      className="space-y-3 rounded-card border border-line bg-surface p-5"
    >
      <h3 className="font-display text-lg text-fg">Ce produit n'est pas au catalogue ?</h3>
      <p className="text-sm text-fg-dim">
        Dites-nous ce que vous cherchez : nous vous recontactons dès qu'il est disponible.
      </p>
      <input
        value={product}
        onChange={(e) => setProduct(e.target.value)}
        placeholder="Quel produit recherchez-vous ?"
        aria-label="Produit recherché"
        className="h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
      />
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Précisions (facultatif)"
        aria-label="Précisions"
        rows={2}
        className="w-full resize-none rounded-xl border border-line bg-bg px-3 py-2 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
      />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Votre nom"
          aria-label="Votre nom"
          className="h-11 rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Téléphone"
          aria-label="Téléphone"
          className="h-11 rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
        />
      </div>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="E-mail (facultatif si téléphone renseigné)"
        aria-label="E-mail"
        className="h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
      />
      {error && <p className="text-sm text-danger">{error}</p>}
      <button
        type="submit"
        className="press flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf hover:brightness-110"
      >
        <Send size={16} /> Être recontacté
      </button>
    </form>
  );
}
