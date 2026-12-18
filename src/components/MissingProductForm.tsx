import { useState } from 'react';
import { Send } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { useT } from '../i18n';

export function MissingProductForm({ defaultProduct = '' }: { defaultProduct?: string }) {
  const { submitMissingProduct, account, phone: savedPhone, email: savedEmail } = useStore();
  const [product, setProduct] = useState(defaultProduct);
  const [name, setName] = useState(account?.name ?? '');
  const [phone, setPhone] = useState(account?.phone ?? savedPhone ?? '');
  const [email, setEmail] = useState(account?.email ?? savedEmail ?? '');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState<{ duplicate: boolean } | null>(null);
  const { t } = useT();
  const m = t.request.missing;
  const [error, setError] = useState<'errorProduct' | 'errorContact' | null>(null);

  if (sent) {
    return (
      <div className="rounded-card border border-leaf/40 bg-leaf-wash/40 p-5 text-center">
        <p className="font-bold text-fg">{m.thanks}</p>
        <p className="mt-1 text-sm text-fg-dim">
          {sent.duplicate ? m.duplicate : m.sent} {m.comeBack}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!product.trim()) {
          setError('errorProduct');
          return;
        }
        if (!phone.trim() && !email.trim()) {
          setError('errorContact');
          return;
        }
        setError(null);
        const result = submitMissingProduct({ product, details, name, phone, email });
        setSent(result);
      }}
      className="space-y-3 rounded-card border border-line bg-surface p-5"
    >
      <h3 className="font-display text-lg text-fg">{m.title}</h3>
      <p className="text-sm text-fg-dim">
        {m.intro}
      </p>
      <input
        value={product}
        onChange={(e) => setProduct(e.target.value)}
        placeholder={m.productPlaceholder}
        aria-label={m.productLabel}
        className="h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
      />
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder={m.detailsPlaceholder}
        aria-label={m.detailsLabel}
        rows={2}
        className="w-full resize-none rounded-xl border border-line bg-bg px-3 py-2 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
      />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={m.name}
          aria-label={m.name}
          className="h-11 rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={m.phone}
          aria-label={m.phone}
          className="h-11 rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
        />
      </div>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={m.emailPlaceholder}
        aria-label={m.emailLabel}
        className="h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
      />
      {error && <p className="text-sm text-danger">{m[error]}</p>}
      <button
        type="submit"
        className="press flex w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf hover:brightness-110"
      >
        <Send size={16} className="rtl:-scale-x-100" /> {m.submit}
      </button>
    </form>
  );
}
