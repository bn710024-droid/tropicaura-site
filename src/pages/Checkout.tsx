import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { MapPin, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { COUNTRIES } from '../lib/countries';
import { money } from '../lib/format';

export function Checkout() {
  const { cartLines, subtotalsByCurrency, singleCurrencyTotal, address, setAddress, placeOrder, account, doc } =
    useStore();
  // Moyens de paiement réglés dans la tour (Réglages › Moyens de paiement).
  const PAYMENTS = (doc?.payments ?? []).map((p) => ({ id: p.id, label: p.label }));
  const navigate = useNavigate();

  const [beneficiary, setBeneficiary] = useState<'moi' | 'proche' | null>(null);
  const [country, setCountry] = useState(address?.country ?? account?.country ?? 'SN');
  const [city, setCity] = useState(address?.city ?? '');
  const [details, setDetails] = useState(address?.details ?? '');
  const [phone, setPhone] = useState(account?.phone ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [transport, setTransport] = useState(true);
  const [payment, setPayment] = useState(() => PAYMENTS[0]?.id ?? '');
  const [locating, setLocating] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Panier vide en arrivant (ou vidé ailleurs) : retour au panier. Jamais juste après la commande :
  // c'est elle qui vide le panier, et le client doit arriver sur la confirmation. La redirection se
  // fait dans un effet : appeler navigate pendant le rendu faisait se battre les deux navigations
  // (client renvoyé au panier sans voir sa confirmation, ou page qui tournait en boucle).
  const placed = useRef(false);
  const empty = cartLines.length === 0;
  useEffect(() => {
    if (empty && !placed.current) navigate('/panier', { replace: true });
    // Sans compte, pas de commande : le suivi passe par le compte (adresse tapée directement).
    else if (!account && !placed.current) navigate('/compte', { replace: true });
  }, [empty, account, navigate]);
  if (empty || !account) return null;

  const isSenegal = country === 'SN';
  // Forfait calculé par la tour pour le pays du visiteur ; vers un autre pays : tarif à confirmer.
  const t = doc?.resolved.transport ?? null;
  const known = !!t && t.fee !== null && country === doc?.resolved.country;
  const fee = transport && known ? (t!.fee as number) : 0;
  const multiCurrency = subtotalsByCurrency.length > 1;
  const cur = subtotalsByCurrency[0]?.currency ?? doc?.resolved.currency ?? 'EUR';
  const total = singleCurrencyTotal !== null && (!transport || known) ? Math.round((singleCurrencyTotal + fee) * 100) / 100 : null;

  const requestLocation = () =>
    new Promise<void>((resolve) => {
      if (!navigator.geolocation) {
        setLocationNote('La localisation n\u2019est pas disponible sur cet appareil : nous utiliserons votre adresse et votre numéro.');
        resolve();
        return;
      }
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
          setLocationNote('Position partagée avec le livreur pour cette commande.');
          setLocating(false);
          resolve();
        },
        () => {
          setLocationNote('Position non partagée : nous utiliserons votre adresse et votre numéro de téléphone.');
          setLocating(false);
          resolve();
        },
        { timeout: 8000 },
      );
    });

  const submit = async () => {
    if (!beneficiary) {
      setError('Choisissez « Valider pour moi » ou « Valider pour un proche ».');
      return;
    }
    if (!city.trim() || !details.trim()) {
      setError('Indiquez une ville et une adresse.');
      return;
    }
    if (!phone.trim()) {
      setError('Un numéro de téléphone est nécessaire pour la livraison.');
      return;
    }
    if (multiCurrency) {
      setError('Votre panier mélange plusieurs devises : le total ne peut pas être confirmé. Séparez votre commande par devise.');
      return;
    }
    setError(null);
    setBusy(true);
    if (isSenegal && beneficiary === 'moi' && !location && locationNote === null) {
      await requestLocation();
    }
    const newAddress = { label: beneficiary === 'moi' ? 'Chez moi' : 'Chez mon proche', country, city, details };
    setAddress(newAddress);
    placed.current = true;
    const order = placeOrder({
      forSelf: beneficiary === 'moi',
      address: newAddress,
      location,
      payment,
      transport,
    });
    setBusy(false);
    navigate(`/commande/${order.reference}`);
  };

  return (
    <PageShell title="Finaliser la commande">
      {/* Les étapes à gauche (720 px au plus), le récapitulatif collant à droite (380 px). */}
      <div className="grid grid-cols-[minmax(0,720px)_380px] items-start justify-between gap-10">
      <div>
        <div className="grid grid-cols-2 gap-3">
          {(['moi', 'proche'] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBeneficiary(b)}
              className={`press rounded-2xl border p-4 text-left ${
                beneficiary === b ? 'border-leaf bg-leaf-wash/40' : 'border-line bg-surface'
              }`}
            >
              <p className="font-bold text-fg">{b === 'moi' ? 'Valider pour moi' : 'Valider pour un proche'}</p>
              <p className="mt-1 text-xs text-fg-dim">
                {b === 'moi' ? 'Livraison à votre adresse.' : 'Livraison à l\u2019adresse d\u2019un proche.'}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          <label className="block text-sm font-semibold text-fg-dim" htmlFor="country">
            Pays de livraison
          </label>
          <select
            id="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg focus:border-leaf focus:outline-none"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ville"
              aria-label="Ville"
              className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Téléphone"
              aria-label="Téléphone"
              className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
          </div>
          <input
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Adresse, repère"
            aria-label="Adresse"
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail (facultatif)"
            aria-label="E-mail"
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
          />
        </div>

        {isSenegal ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
            <MapPin size={18} className="mt-0.5 shrink-0 text-leaf" />
            <div className="text-sm text-fg-dim">
              <p className="font-bold text-fg">Livraison à domicile par nos livreurs (moto)</p>
              <p className="mt-1">
                Avec votre accord, nous partageons votre position avec le livreur pour la commande en cours.
                En cas de refus ou d'indisponibilité, votre adresse et votre numéro suffisent. Aucun suivi en
                temps réel n'est promis.
              </p>
              {locationNote && <p className="mt-2 font-semibold text-leaf">{locationNote}</p>}
              {!location && !locationNote && (
                <button
                  onClick={requestLocation}
                  disabled={locating}
                  className="press mt-2 rounded-full border border-leaf px-4 py-2 text-xs font-bold text-leaf"
                >
                  {locating ? 'Localisation…' : 'Partager ma position'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-line bg-surface p-4 text-sm text-fg-dim">
            <p className="font-bold text-fg">Livraison internationale (GP)</p>
            <p className="mt-1">
              Notre équipe vous contacte pour convenir de la livraison (porte à porte ou jusqu'à l'aéroport),
              de son tarif et de son délai.
            </p>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-surface p-4">
          <div>
            <p className="font-bold text-fg">Transport</p>
            <p className="text-xs text-fg-faint">
              {transport ? (known ? `${isSenegal ? 'Livraison à domicile (moto)' : 'Forfait'} : ${money(fee, cur)}` : 'Tarif à confirmer') : 'Sans transport (retrait ou organisation personnelle)'}
            </p>
          </div>
          <button
            role="switch"
            aria-checked={transport}
            onClick={() => setTransport((t) => !t)}
            className={`press h-7 w-12 rounded-full ${transport ? 'bg-leaf' : 'bg-white/10'}`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white transition-transform ${transport ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-fg-dim">Moyen de paiement</p>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENTS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPayment(p.id)}
                className={`press rounded-xl border px-3 py-2.5 text-sm font-bold ${
                  payment === p.id ? 'border-leaf bg-leaf-wash/40 text-fg' : 'border-line text-fg-dim'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-start gap-2 text-xs text-fg-faint">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" /> Rien n'est prélevé ici : notre équipe vous indique comment
            régler, puis confirme votre commande dès réception du paiement.
          </p>
        </div>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

      </div>
        <aside aria-label="Total" className="sticky top-[100px] rounded-card border border-line bg-sheet p-7">
          {multiCurrency ? (
            <p className="text-sm text-star">
              Panier à plusieurs devises : total à confirmer, aucune commande à montant incertain.
            </p>
          ) : (
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-fg-dim">Total à payer</span>
              <span className="tabular-nums font-display text-2xl text-fg">
                {total !== null ? money(total, cur) : 'À confirmer'}
              </span>
            </div>
          )}
          <button
            onClick={submit}
            disabled={busy}
            className="press mt-4 w-full rounded-full bg-leaf px-6 py-4 text-[16px] font-extrabold text-on-leaf disabled:opacity-50"
          >
            {busy ? 'Envoi…' : 'Envoyer ma commande'}
          </button>
          <p className="mt-3 text-[14px] text-fg-faint">Rien n'est prélevé : notre équipe vous indique comment régler.</p>
        </aside>
      </div>
    </PageShell>
  );
}
