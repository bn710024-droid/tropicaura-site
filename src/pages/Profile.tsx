import { useNavigate } from 'react-router-dom';
import { LogOut, Radio, ShieldCheck, User } from 'lucide-react';
import { Header } from '../components/Header';
import { useStore } from '../store/StoreContext';
import { COUNTRIES } from '../lib/countries';
import { CONTROL_LINKS } from '../lib/control';

const TYPE_LABEL = { particulier: 'Particulier', grossiste: 'Grossiste', importateur: 'Importateur' } as const;

export function Profile() {
  const { account, logout, setAccountCountry } = useStore();
  const navigate = useNavigate();

  if (!account) {
    return (
      <>
        <Header />
        <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 pb-28 pt-12 text-center lg:pb-16">
          <User size={40} className="text-leaf" />
          <h1 className="mt-3 font-display text-2xl text-fg">Vous n'êtes pas connecté</h1>
          <p className="mt-2 text-sm text-fg-dim">Créez un compte pour suivre vos commandes et vos favoris.</p>
          <button
            onClick={() => navigate('/compte')}
            className="press mt-6 rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf"
          >
            Créer un compte / Me connecter
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-28 pt-6 lg:max-w-[720px] lg:pb-16 lg:pt-10">
        <h1 className="font-display text-3xl text-fg">Mon profil</h1>

        <div className="mt-6 rounded-card border border-line bg-surface p-5">
          <p className="font-bold text-fg">{account.name}</p>
          <p className="text-sm text-fg-dim">
            {TYPE_LABEL[account.type]}
            {account.company ? ` · ${account.company}` : ''}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-fg-faint">Téléphone</p>
              <p className="font-semibold text-fg">{account.phone || '—'}</p>
            </div>
            <div>
              <p className="text-fg-faint">E-mail</p>
              <p className="font-semibold text-fg">{account.email || '—'}</p>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-fg-faint" htmlFor="profile-country">
                Pays (pilote les produits et offres visibles)
              </label>
              <select
                id="profile-country"
                value={account.country ?? ''}
                onChange={(e) => setAccountCountry(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-bg px-3 text-sm text-fg focus:border-leaf focus:outline-none"
              >
                <option value="">Non renseigné</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="press mt-5 flex items-center gap-2 text-sm font-bold text-danger"
          >
            <LogOut size={16} /> Se déconnecter
          </button>
        </div>

        <div className="mt-6 rounded-card border border-line bg-surface p-5">
          <div className="flex items-center gap-2">
            <Radio size={17} className="text-leaf" />
            <h2 className="font-display text-lg text-fg">Tour de contrôle</h2>
          </div>
          <p className="mt-1 text-sm text-fg-dim">
            Raccordements préparés entre ce client et le futur logiciel d'administration de
            l'équipe. Rien n'est connecté aujourd'hui : le catalogue, les commandes et les
            profils restent sur cet appareil.
          </p>
          <div className="mt-4 space-y-2">
            {CONTROL_LINKS.map((link) => (
              <div key={link.id} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-bg p-3">
                <div className="min-w-0">
                  <p className="font-bold text-fg">{link.label}</p>
                  <p className="text-xs text-fg-faint">{link.scope}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    link.connected ? 'bg-leaf-wash text-leaf' : 'bg-white/5 text-fg-faint'
                  }`}
                >
                  {link.connected ? 'Connecté' : 'Non connecté'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 flex items-start gap-2 text-xs text-fg-faint">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" /> Votre compte et vos favoris sont enregistrés dans ce
          navigateur ; vos commandes et demandes sont envoyées à notre équipe.
        </p>
      </main>
    </>
  );
}
