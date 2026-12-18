import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { MapPin, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { countriesNamed } from '../lib/countries';
import { money } from '../lib/format';
import { promoGains } from '../lib/promotions';
import { useT } from '../i18n';
import { zoneName } from '../lib/sharedWords';

export function Checkout() {
  const only = useSearchParams()[0].get('box') ?? undefined;
  const { cartLines: allLines, subtotalsByCurrency: allTotals, address, setAddress, placeOrder, account, doc, promoProgress, resolveLine } =
    useStore();
  const { t: tr } = useT();
  const c = tr.checkout;
  // Moyens de paiement réglés dans la tour (Réglages › Moyens de paiement). L'identifiant envoyé ne
  // change jamais ; seul le nom affiché du virement et de la carte suit la langue.
  const shownPayment: Record<string, string> = { virement: c.payment.virement, carte: c.payment.carte };
  const PAYMENTS = (doc?.payments ?? []).map((p) => ({ id: p.id, label: shownPayment[p.id] ?? (p.title || p.label || p.id), detail: p.detail ?? '' }));
  const navigate = useNavigate();
  // « Commander » depuis une box : elle seule ; le reste du panier attend.
  const cartLines = only ? allLines.filter((l) => l.id === only) : allLines;
  const subtotalsByCurrency = only
    ? cartLines.flatMap((l) => {
        const r = resolveLine(l.id);
        return r && r.price !== null ? [{ currency: r.currency, amount: Math.round(r.price * l.qty * 100) / 100 }] : [];
      })
    : allTotals;
  const singleCurrencyTotal = subtotalsByCurrency.length === 1 ? subtotalsByCurrency[0].amount : null;

  // Comme dans l'application : « pour moi » par défaut, « pour un proche » d'un geste.
  const [beneficiary, setBeneficiary] = useState<'moi' | 'proche'>('moi');
  const [country, setCountry] = useState(address?.country ?? account?.country ?? 'SN');
  const [city, setCity] = useState(address?.city ?? '');
  const [details, setDetails] = useState(address?.details ?? '');
  const [phone, setPhone] = useState(account?.phone ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [transport, setTransport] = useState(true);
  const [picked, setPayment] = useState('');
  // Catalogue arrivé après l'ouverture de la page : le premier moyen proposé est choisi d'office.
  // Hors Sénégal, la carte (sinon le virement) d'office plutôt qu'Orange Money ou Wave.
  const abroad = (address?.country ?? account?.country ?? 'SN') !== 'SN';
  const fallback = (abroad ? (PAYMENTS.find((p) => p.id === 'carte') ?? PAYMENTS.find((p) => p.id === 'virement')) : null) ?? PAYMENTS[0];
  const payment = PAYMENTS.some((p) => p.id === picked) ? picked : (fallback?.id ?? '');
  const [locating, setLocating] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [locationNote, setLocationNote] = useState<keyof typeof c.location | null>(null);
  const [error, setError] = useState<keyof typeof c.errors | null>(null);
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
  // GP réglé pour ce pays : tarif confirmé par l'équipe, aucun forfait ajouté au total.
  const gp = (doc?.delivery?.gp ?? []).find((g) => g.country === country) ?? null;
  const known = !gp && !!t && t.fee !== null && country === doc?.resolved.country;
  const fullFee = transport && known ? (t!.fee as number) : 0;
  // Cadeaux et livraison offerte, selon le pays où part la commande.
  const gains = promoGains(promoProgress(country, only));
  const shipFree = !!gains.shipping && fullFee > 0;
  const fee = shipFree ? 0 : fullFee;
  const saved = cartLines.reduce((s, l) => {
    const r = resolveLine(l.id);
    return s + (r?.was !== undefined && r.price !== null ? (r.was - r.price) * l.qty : 0);
  }, 0) + (fullFee - fee);
  const multiCurrency = subtotalsByCurrency.length > 1;
  const cur = subtotalsByCurrency[0]?.currency ?? doc?.resolved.currency ?? 'EUR';
  const zoneLabel = known ? zoneName(t!) : '';
  const total = singleCurrencyTotal !== null && (!transport || known) ? Math.round((singleCurrencyTotal + fee) * 100) / 100 : null;

  const requestLocation = () =>
    new Promise<void>((resolve) => {
      if (!navigator.geolocation) {
        setLocationNote('unavailable');
        resolve();
        return;
      }
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
          setLocationNote('shared');
          setLocating(false);
          resolve();
        },
        () => {
          setLocationNote('refused');
          setLocating(false);
          resolve();
        },
        { timeout: 8000 },
      );
    });

  const submit = async () => {
    if (!city.trim() || !details.trim()) {
      setError('address');
      return;
    }
    if (!phone.trim()) {
      setError('phone');
      return;
    }
    if (multiCurrency) {
      setError('currency');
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
      only,
    });
    setBusy(false);
    navigate(`/commande/${order.reference}`);
  };

  return (
    <PageShell title={c.title}>
      {/* Les étapes à gauche (720 px au plus), le récapitulatif collant à droite (380 px). */}
      <div className="grid grid-cols-[minmax(0,720px)_380px] items-start justify-between gap-10">
      <div>
        <div className="grid grid-cols-2 gap-3">
          {(['moi', 'proche'] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBeneficiary(b)}
              className={`press rounded-2xl border p-4 text-start ${
                beneficiary === b ? 'border-leaf bg-leaf-wash/40' : 'border-line bg-surface'
              }`}
            >
              <p className="font-bold text-fg">{b === 'moi' ? c.forSelf : c.forOther}</p>
              <p className="mt-1 text-xs text-fg-dim">
                {b === 'moi' ? c.forSelfDetail : c.forOtherDetail}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          <label className="block text-sm font-semibold text-fg-dim" htmlFor="country">
            {c.country}
          </label>
          <select
            id="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg focus:border-leaf focus:outline-none"
          >
            {countriesNamed().map((k) => (
              <option key={k.code} value={k.code}>
                {k.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={c.city}
              aria-label={c.city}
              className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={c.phone}
              aria-label={c.phone}
              className="h-11 rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
          </div>
          <input
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={c.addressPlaceholder}
            aria-label={c.address}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={c.emailPlaceholder}
            aria-label={c.email}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
          />
        </div>

        {isSenegal ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
            <MapPin size={18} className="mt-0.5 shrink-0 text-leaf" />
            <div className="text-sm text-fg-dim">
              <p className="font-bold text-fg">{c.home.title}</p>
              <p className="mt-1">{c.home.body}</p>
              {locationNote && <p className="mt-2 font-semibold text-leaf">{c.location[locationNote]}</p>}
              {!location && !locationNote && (
                <button
                  onClick={requestLocation}
                  disabled={locating}
                  className="press mt-2 rounded-full border border-leaf px-4 py-2 text-xs font-bold text-leaf"
                >
                  {locating ? c.home.locating : c.home.share}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-line bg-surface p-4 text-sm text-fg-dim">
            <p className="font-bold text-fg">{c.intl.title}{gp ? ' (GP)' : zoneLabel ? ` · ${zoneLabel}` : ''}</p>
            <p className="mt-1">
              {!transport
                ? c.intl.noTransport
                : gp
                  ? c.intl.gp(gp.options.includes('domicile'), gp.options.some((o) => o !== 'domicile'))
                  : known
                    ? `${shipFree ? c.intl.shipFree(money(fullFee, cur)) : c.intl.flatFee(zoneLabel, money(fee, cur))} ${c.intl.contactHandover}`
                    : c.intl.contactAll}
            </p>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-surface p-4">
          <div>
            <p className="font-bold text-fg">{c.transport.title}</p>
            <p className="text-xs text-fg-faint">
              {transport ? (known ? c.transport.line(isSenegal ? c.transport.home : c.transport.zone(zoneLabel), shipFree ? c.transport.free(money(fullFee, cur)) : money(fee, cur)) : c.transport.toConfirm) : c.transport.none}
            </p>
          </div>
          <button
            role="switch"
            aria-label={c.transport.title}
            aria-checked={transport}
            onClick={() => setTransport((t) => !t)}
            className={`press h-7 w-12 rounded-full ${transport ? 'bg-leaf' : 'bg-white/10'}`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white transition-transform ${transport ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'}`}
            />
          </button>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-fg-dim">{c.payment.title}</p>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENTS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPayment(p.id)}
                aria-pressed={payment === p.id}
                className={`press rounded-xl border px-4 py-3 text-start ${
                  payment === p.id ? 'border-leaf bg-leaf-wash/40 text-fg' : 'border-line text-fg-dim hover:border-white/25'
                }`}
              >
                <span className="block text-sm font-bold">{p.label}</span>
                {!!p.detail && <span className="mt-0.5 block text-xs font-medium text-fg-faint">{p.detail}</span>}
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-start gap-2 text-xs text-fg-faint">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" /> {c.payment.nothingCharged}
          </p>
        </div>

      </div>
        <aside aria-label={c.total} className="sticky top-[100px] rounded-card border border-line bg-sheet p-7">
          {(gains.gifts.length > 0 || saved > 0) && !multiCurrency && (
            <ul className="mb-4 space-y-2 border-b border-line pb-4 text-[15px]">
              {gains.gifts.map((g) => (
                <li key={g.promoId} className="flex justify-between gap-4"><span className="text-fg-dim">{c.gift(g.qty, g.name, g.label ?? '')}</span><span className="font-bold text-leaf">{c.giftFree}</span></li>
              ))}
              {shipFree && <li className="flex justify-between gap-4"><span className="text-fg-dim">{c.delivery}</span><span className="font-bold text-leaf">{c.deliveryFree}</span></li>}
              {saved > 0 && <li className="flex justify-between gap-4"><span className="text-fg-dim">{c.youSave}</span><span className="font-bold tabular-nums text-leaf">{money(saved, cur)}</span></li>}
            </ul>
          )}
          {multiCurrency ? (
            <p className="text-sm text-star">
              {c.multiCurrency}
            </p>
          ) : (
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-fg-dim">{c.totalToPay}</span>
              <span className="tabular-nums font-display text-2xl text-fg">
                {total !== null ? money(total, cur) : c.toConfirm}
              </span>
            </div>
          )}
          <button
            onClick={submit}
            disabled={busy}
            className="press mt-4 w-full rounded-full bg-leaf px-6 py-4 text-[16px] font-extrabold text-on-leaf disabled:opacity-50"
          >
            {busy ? c.sending : c.send}
          </button>
          {/* L'erreur s'affiche sous le bouton qui vient d'être touché, pas en bas de page. */}
          {error && <p role="alert" className="mt-3 text-sm font-semibold text-danger">{c.errors[error]}</p>}
          <p className="mt-3 text-[14px] text-fg-faint">{c.nothingChargedShort}</p>
        </aside>
      </div>
    </PageShell>
  );
}
