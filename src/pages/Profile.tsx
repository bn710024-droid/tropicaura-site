import { Link, useNavigate } from 'react-router-dom';
import { IoDocumentTextOutline, IoHeartOutline, IoLogOutOutline, IoPersonOutline, IoReceiptOutline, IoShieldCheckmarkOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { countriesNamed, countryName } from '../lib/countries';
import { LANG_INFO, langsFor, useT, type Lang } from '../i18n';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-line py-4 last:border-0">
      <dt className="text-[16px] text-fg-faint">{label}</dt>
      <dd className="text-end text-[16px] font-bold text-fg">{value || '—'}</dd>
    </div>
  );
}

const select = 'mt-3 h-12 w-full max-w-[420px] rounded-xl border border-line bg-bg px-4 text-[16px] text-fg focus:border-leaf focus:outline-none';

export function Profile() {
  const { account, logout, setAccountCountry, isPro, favorites, orders, proRequests, catalog, setVisitor, lang, setLang } = useStore();
  const { t, fmt } = useT();
  const p = t.profile;
  const navigate = useNavigate();

  if (!account) {
    return (
      <PageShell poster scene="profil" title={p.title}>
        <EmptyState icon={<IoPersonOutline size={40} />} title={p.notSignedInTitle} body={p.notSignedInBody} cta={t.common.createAccount} onPress={() => navigate('/compte')} />
        {/* Sans compte : changer d'espace (le choix de la première visite n'est pas définitif). */}
        <p className="mt-2 text-center text-[15px] text-fg-dim">
          {isPro ? p.inPros : p.inParticuliers}{' '}
          <button type="button" onClick={() => { setVisitor(isPro ? 'b2c' : 'b2b'); navigate('/'); }} className="font-bold text-leaf underline-offset-4 hover:underline">
            {isPro ? p.toParticuliers : p.toPros}
          </button>
        </p>
      </PageShell>
    );
  }

  const country = account.country ? countryName(account.country, fmt.locale) : '';
  const shortcuts = [
    { to: '/favoris', label: p.myFavorites, count: favorites.filter((id) => !!catalog.byId[id]).length, icon: IoHeartOutline },
    isPro
      ? { to: '/commandes', label: p.myRequests, count: proRequests.length, icon: IoDocumentTextOutline }
      : { to: '/commandes', label: p.myOrders, count: orders.length, icon: IoReceiptOutline },
  ];

  return (
    <PageShell poster scene="profil" title={account.name} lead={[p.types[account.type], account.company, country].filter(Boolean).join(' · ')}>
      <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10">
        <section aria-labelledby="compte-titre" className="rounded-card border border-line bg-surface p-8">
          <h2 id="compte-titre" className="font-display text-[26px] text-fg">{p.myAccount}</h2>
          <dl className="mt-4">
            <Row label={p.name} value={account.name} />
            {account.type !== 'particulier' && <Row label={p.company} value={account.company ?? ''} />}
            <Row label={p.phone} value={account.phone} />
            {account.type !== 'particulier' && <Row label="WhatsApp" value={account.whatsapp ?? ''} />}
            <Row label={p.email} value={account.email ?? ''} />
          </dl>
          <label className="mt-6 block text-[16px] font-bold text-fg" htmlFor="profile-country">
            {p.country}
            <span className="mt-1 block text-[14px] font-medium text-fg-faint">{p.countryHint}</span>
          </label>
          <select id="profile-country" value={account.country ?? ''} onChange={(e) => setAccountCountry(e.target.value)} className={select}>
            <option value="">{p.notSet}</option>
            {countriesNamed(fmt.locale).map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
          <label className="mt-6 block text-[16px] font-bold text-fg" htmlFor="profile-lang">
            {p.language}
            <span className="mt-1 block text-[14px] font-medium text-fg-faint">{p.languageHint}</span>
          </label>
          <select id="profile-lang" value={lang} onChange={(e) => setLang(e.target.value as Lang)} className={select}>
            {langsFor(isPro).map((l) => (
              <option key={l} value={l} lang={l}>{LANG_INFO[l].name}</option>
            ))}
          </select>
        </section>

        <aside className="space-y-4">
          {shortcuts.map((s) => (
            <Link key={s.to + s.label} to={s.to} className="card-hover flex items-center gap-4 rounded-card border border-line bg-surface p-5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-leaf-wash text-leaf"><s.icon size={22} /></span>
              <span className="flex-1 text-[17px] font-bold text-fg">{s.label}</span>
              <span className="text-[17px] font-extrabold tabular-nums text-fg-dim">{s.count}</span>
            </Link>
          ))}
          <button type="button" onClick={() => { logout(); navigate('/'); }} className="press flex w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-3.5 text-[16px] font-bold text-danger hover:bg-danger-wash">
            <IoLogOutOutline size={19} className="rtl:-scale-x-100" /> {p.logout}
          </button>
          <p className="flex items-start gap-2 text-[14px] leading-[1.5] text-fg-faint">
            <IoShieldCheckmarkOutline size={17} className="mt-0.5 shrink-0" />
            {p.privacy}
          </p>
        </aside>
      </div>
    </PageShell>
  );
}
