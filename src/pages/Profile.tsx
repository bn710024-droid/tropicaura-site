import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IoDocumentTextOutline, IoHeartOutline, IoLogOutOutline, IoPersonOutline, IoReceiptOutline, IoShieldCheckmarkOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { EmptyState } from '../components/EmptyState';
import { play, setSoundsOn, soundsOn } from '../lib/sounds';
import { useStore } from '../store/StoreContext';
import { COUNTRIES } from '../lib/countries';

const TYPE_LABEL = { particulier: 'Particulier', grossiste: 'Grossiste', importateur: 'Importateur' } as const;

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-line py-4 last:border-0">
      <dt className="text-[16px] text-fg-faint">{label}</dt>
      <dd className="text-right text-[16px] font-bold text-fg">{value || '—'}</dd>
    </div>
  );
}

export function Profile() {
  const [sounds, setSounds] = useState(soundsOn);
  const { account, logout, setAccountCountry, isPro, favorites, orders, proRequests, catalog, setVisitor } = useStore();
  const navigate = useNavigate();

  if (!account) {
    return (
      <PageShell poster scene="profil" title="Profil">
        <EmptyState icon={<IoPersonOutline size={40} />} title="Vous n'êtes pas connecté" body="Créez votre compte pour suivre vos commandes et retrouver vos favoris." cta="Créer mon compte" onPress={() => navigate('/compte')} />
        {/* Sans compte : changer d'espace (le choix de la première visite n'est pas définitif). */}
        <p className="mt-2 text-center text-[15px] text-fg-dim">
          Vous êtes dans l'espace {isPro ? 'grossistes et importateurs' : 'particuliers'}.{' '}
          <button type="button" onClick={() => { setVisitor(isPro ? 'b2c' : 'b2b'); navigate('/'); }} className="font-bold text-leaf underline-offset-4 hover:underline">
            Passer à l'espace {isPro ? 'particuliers' : 'professionnels'}
          </button>
        </p>
      </PageShell>
    );
  }

  const country = COUNTRIES.find((c) => c.code === account.country)?.name ?? '';
  const shortcuts = [
    { to: '/favoris', label: 'Mes favoris', count: favorites.filter((id) => !!catalog.byId[id]).length, icon: IoHeartOutline },
    isPro
      ? { to: '/commandes', label: 'Mes demandes', count: proRequests.length, icon: IoDocumentTextOutline }
      : { to: '/commandes', label: 'Mes commandes', count: orders.length, icon: IoReceiptOutline },
  ];

  return (
    <PageShell poster scene="profil" title={account.name} lead={[TYPE_LABEL[account.type], account.company, country].filter(Boolean).join(' · ')}>
      <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10">
        <section aria-labelledby="compte-titre" className="rounded-card border border-line bg-surface p-8">
          <h2 id="compte-titre" className="font-display text-[26px] text-fg">Mon compte</h2>
          <dl className="mt-4">
            <Row label="Nom" value={account.name} />
            {account.type !== 'particulier' && <Row label="Société" value={account.company ?? ''} />}
            <Row label="Téléphone" value={account.phone} />
            {account.type !== 'particulier' && <Row label="WhatsApp" value={account.whatsapp ?? ''} />}
            <Row label="E-mail" value={account.email ?? ''} />
          </dl>
          <label className="mt-6 block text-[16px] font-bold text-fg" htmlFor="profile-country">
            Pays
            <span className="mt-1 block text-[14px] font-medium text-fg-faint">Il décide des produits, des prix et de la devise affichés.</span>
          </label>
          <select id="profile-country" value={account.country ?? ''} onChange={(e) => setAccountCountry(e.target.value)} className="mt-3 h-12 w-full max-w-[420px] rounded-xl border border-line bg-bg px-4 text-[16px] text-fg focus:border-leaf focus:outline-none">
            <option value="">Non renseigné</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </section>

        <aside className="space-y-4">
          {shortcuts.map((s) => (
            <Link key={s.label} to={s.to} className="card-hover flex items-center gap-4 rounded-card border border-line bg-surface p-5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-leaf-wash text-leaf"><s.icon size={22} /></span>
              <span className="flex-1 text-[17px] font-bold text-fg">{s.label}</span>
              <span className="text-[17px] font-extrabold tabular-nums text-fg-dim">{s.count}</span>
            </Link>
          ))}
          <button type="button" onClick={() => { logout(); navigate('/'); }} className="press flex w-full items-center justify-center gap-2 rounded-full border border-line px-6 py-3.5 text-[16px] font-bold text-danger hover:bg-danger-wash">
            <IoLogOutOutline size={19} /> Se déconnecter
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={sounds}
            onClick={() => {
              setSoundsOn(!sounds);
              setSounds(!sounds);
              if (!sounds) play('love');
            }}
            className="press flex w-full items-center gap-4 rounded-card border border-line bg-surface p-5 text-left"
          >
            <span className="flex-1">
              <span className="block text-[17px] font-bold text-fg">Sons du site</span>
              <span className="block text-[14px] text-fg-dim">Ajout au panier, commande envoyée…</span>
            </span>
            <span className={`h-[30px] w-[50px] shrink-0 rounded-full p-[3px] transition-colors ${sounds ? 'bg-leaf' : 'bg-white/15'}`}>
              <span className={`block h-6 w-6 rounded-full transition-transform ${sounds ? 'translate-x-5 bg-on-leaf' : 'bg-fg'}`} />
            </span>
          </button>
          <p className="flex items-start gap-2 text-[14px] leading-[1.5] text-fg-faint">
            <IoShieldCheckmarkOutline size={17} className="mt-0.5 shrink-0" />
            Votre compte et vos favoris sont enregistrés dans ce navigateur ; vos commandes et demandes sont envoyées à notre équipe, qui en assure le suivi.
          </p>
        </aside>
      </div>
    </PageShell>
  );
}
