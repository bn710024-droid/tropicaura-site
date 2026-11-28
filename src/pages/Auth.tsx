import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Ship, User } from 'lucide-react';
import { Header } from '../components/Header';
import { useStore } from '../store/StoreContext';
import { COUNTRIES } from '../lib/countries';
import type { AccountType } from '../lib/types';

const TYPES: { id: AccountType; label: string; help: string; icon: typeof User }[] = [
  { id: 'particulier', label: 'Particulier', help: 'Pour vos achats personnels', icon: User },
  { id: 'grossiste', label: 'Grossiste', help: 'Commandes en gros, avion ou bateau', icon: Building2 },
  { id: 'importateur', label: 'Importateur', help: 'Volumes conteneur, EXW / FOB', icon: Ship },
];

export function Auth() {
  const { createAccount } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [type, setType] = useState<AccountType | null>(null);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [error, setError] = useState<string | null>(null);

  const steps = type === 'particulier' ? 3 : 3;

  const next = () => {
    if (step === 1) {
      if (!type) {
        setError('Choisissez un type de compte.');
        return;
      }
      setError(null);
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!name.trim() || !phone.trim() || !country) {
        setError('Nom, téléphone et pays sont obligatoires.');
        return;
      }
      if (type !== 'particulier' && !company.trim()) {
        setError('Indiquez le nom de votre société.');
        return;
      }
      setError(null);
      setStep(3);
      return;
    }
    if (!type) return;
    createAccount({ type, name, company: company || undefined, phone, email: email || undefined, whatsapp: whatsapp || undefined, country });
    navigate('/profil');
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-28 pt-8 lg:pb-16">
        <div className="mb-6 flex items-center gap-1.5" aria-label={`Étape ${step} sur ${steps}`}>
          {Array.from({ length: steps }).map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-leaf' : 'bg-white/10'}`} />
          ))}
        </div>

        {step === 1 && (
          <div>
            <h1 className="font-display text-2xl text-fg">Quel type de compte ?</h1>
            <div className="mt-5 space-y-3">
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setType(t.id)}
                  className={`press flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${
                    type === t.id ? 'border-leaf bg-leaf-wash/40' : 'border-line bg-surface'
                  }`}
                >
                  <t.icon size={22} className="text-leaf" />
                  <span>
                    <span className="block font-bold text-fg">{t.label}</span>
                    <span className="block text-xs text-fg-dim">{t.help}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h1 className="font-display text-2xl text-fg">Vos informations</h1>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom complet"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
            {type !== 'particulier' && (
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Société"
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
              />
            )}
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Téléphone"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
            {type !== 'particulier' && (
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="WhatsApp"
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
              />
            )}
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail (facultatif)"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
            />
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg focus:border-leaf focus:outline-none"
            >
              <option value="">Pays (obligatoire)</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="font-display text-2xl text-fg">C'est prêt</h1>
            <p className="mt-2 text-sm text-fg-dim">
              Votre compte de démonstration est enregistré sur cet appareil. Aucun service
              d'authentification réel (Apple, Google, SMS) n'est connecté sur cette version :
              CONTROL_ENDPOINT reste à `null`.
            </p>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-danger">{error}</p>}

        <div className="mt-6 flex gap-3">
          {step > 1 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="press flex-1 rounded-full border border-line px-6 py-3 text-sm font-bold text-fg-dim"
            >
              Retour
            </button>
          )}
          <button
            onClick={next}
            className="press flex-1 rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf"
          >
            {step === 3 ? "Entrer dans l'application" : 'Continuer'}
          </button>
        </div>
      </main>
    </>
  );
}
