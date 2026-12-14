import { isPhone } from '../lib/identity';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoBriefcaseOutline, IoCallOutline, IoCheckmark, IoLogoWhatsapp, IoMailOutline, IoPersonOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { useStore } from '../store/StoreContext';
import { COUNTRIES } from '../lib/countries';
import type { AccountType } from '../lib/types';

/**
 * Inscription en 4 étapes, comme l'application : 1 « Vous êtes », 2 « Vos informations »,
 * 3 « Choix de connexion », 4 « Recommandation ». Le compte est créé à la dernière étape.
 */
type Step = 1 | 2 | 3 | 4;
const STEP_TITLE: Record<Step, string> = { 1: 'Vous êtes', 2: 'Vos informations', 3: 'Choix de connexion', 4: 'Recommandation' };
type Errors = Partial<Record<'name' | 'company' | 'phone' | 'whatsapp' | 'email' | 'country', string>>;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function Choice({ selected, onClick, icon, title, detail }: { selected: boolean; onClick: () => void; icon: ReactNode; title: string; detail: string }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onClick} className={`press flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition-colors ${selected ? 'border-leaf bg-leaf-wash/40' : 'border-line bg-surface hover:border-line-strong'}`}>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${selected ? 'bg-leaf text-on-leaf' : 'bg-white/[0.06] text-leaf'}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-extrabold text-fg">{title}</span>
        <span className="mt-0.5 block text-[15px] text-fg-dim">{detail}</span>
      </span>
      {selected && <IoCheckmark size={22} className="shrink-0 text-leaf" />}
    </button>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[16px] font-bold text-fg">{label}</label>
      {hint && <p className="mt-0.5 text-[14px] text-fg-faint">{hint}</p>}
      <div className="mt-2">{children}</div>
      {error && <p id={`${id}-erreur`} className="mt-1.5 text-[15px] text-danger">{error}</p>}
    </div>
  );
}
const input = (bad?: string) => `h-12 w-full rounded-xl border bg-bg px-4 text-[16px] text-fg placeholder:text-fg-faint focus:outline-none ${bad ? 'border-danger' : 'border-line focus:border-leaf'}`;

export function Auth() {
  const { createAccount, catalog, isPro, country: shownCountry } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  // Par défaut : l'espace où l'on est (un pro qui envoie sa demande ne bascule pas chez les particuliers).
  const [kind, setKind] = useState<'particulier' | 'pro'>(isPro ? 'pro' : 'particulier');
  const [activity, setActivity] = useState<Exclude<AccountType, 'particulier'>>('grossiste');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  // Par défaut : le pays déjà choisi en haut à droite (celui des prix affichés).
  const [country, setCountry] = useState(shownCountry ?? '');
  const [login, setLogin] = useState<'tel' | 'email'>('tel');
  const [errors, setErrors] = useState<Errors>({});
  const pro = kind === 'pro';

  const validateInfo = () => {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = 'Indiquez votre nom.';
    if (pro && company.trim().length < 2) e.company = 'Indiquez le nom de votre société.';
    if (!isPhone(phone)) e.phone = 'Indiquez un numéro avec l’indicatif du pays, par exemple +221 77 123 45 67.';
    if (!country) e.country = 'Choisissez votre pays : les offres et les produits en dépendent.';
    if (email.trim() && !isEmail(email)) e.email = 'Cette adresse semble incomplète. Corrigez-la ou laissez le champ vide.';
    if (pro && !isPhone(whatsapp)) e.whatsapp = 'Indiquez votre numéro WhatsApp avec l’indicatif du pays : c’est là que nous vous écrivons.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const finish = () => {
    createAccount({
      type: pro ? activity : 'particulier',
      name: name.trim(),
      company: pro ? company.trim() : undefined,
      phone: phone.trim(),
      email: email.trim() || undefined,
      whatsapp: pro && whatsapp.trim() ? whatsapp.trim() : undefined,
      country,
      login,
    });
    // Retour là où l'inscription a été demandée (une fiche, « Ma demande »…), sinon l'étal. Compte
    // de l'autre espace : la page d'avant n'existe pas dans ce catalogue, on ouvre son étal.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0 && pro === isPro) navigate(-1);
    else navigate('/', { replace: true });
  };

  const next = () => {
    if (step === 1) return setStep(2);
    if (step === 2) {
      if (validateInfo()) return setStep(3);
      // Premier champ en erreur : mis en vue et sélectionné.
      return requestAnimationFrame(() => {
        const bad = document.querySelector<HTMLElement>('[aria-invalid="true"]');
        bad?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        bad?.focus({ preventScroll: true });
      });
    }
    if (step === 3) {
      if (login === 'email' && !isEmail(email)) return setErrors({ email: 'Indiquez une adresse e-mail valide pour cette connexion.' });
      setErrors({});
      return setStep(4);
    }
    finish();
  };

  const share = () => {
    const text = `Découvre Tropicaura : fruits et légumes du Sénégal, frais, séchés et transformés. ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  return (
    <PageShell title="Créer mon compte">
      <div className="grid grid-cols-[minmax(0,560px)_minmax(0,1fr)] items-start gap-14">
        <div>
          {/* Progression : un segment par étape. */}
          <div role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step} aria-label={`Étape ${step} sur 4 : ${STEP_TITLE[step]}`}>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((s) => (
                <span key={s} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${s <= step ? 'bg-leaf' : 'bg-white/10'}`} />
              ))}
            </div>
            <p className="mt-3 text-[15px] font-bold text-fg-faint">Étape {step} sur 4</p>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.form
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-6"
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
              noValidate
            >
              <h2 className="font-display text-[30px] text-fg">{STEP_TITLE[step]}</h2>

              {step === 1 && (
                <div role="radiogroup" aria-label="Type de compte" className="mt-5 space-y-3">
                  <Choice selected={!pro} onClick={() => setKind('particulier')} icon={<IoPersonOutline size={22} />} title="Particulier" detail="Produits séchés et transformés, livrés chez vous." />
                  <Choice selected={pro} onClick={() => setKind('pro')} icon={<IoBriefcaseOutline size={22} />} title="Professionnel" detail="Grossiste ou importateur : volumes, EXW ou FOB, avion ou bateau." />
                </div>
              )}

              {step === 2 && (
                <div className="mt-5 space-y-5">
                  {pro && (
                    <div role="radiogroup" aria-label="Votre activité">
                      <p className="text-[16px] font-bold text-fg">Votre activité</p>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        {(['grossiste', 'importateur'] as const).map((a) => (
                          <button key={a} type="button" role="radio" aria-checked={activity === a} onClick={() => setActivity(a)} className={`press h-12 rounded-xl border text-[16px] font-bold ${activity === a ? 'border-leaf bg-leaf-wash/40 text-fg' : 'border-line bg-surface text-fg-dim'}`}>
                            {a === 'grossiste' ? 'Grossiste' : 'Importateur'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <Field id="nom" label="Votre nom" error={errors.name}>
                    <input id="nom" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} className={input(errors.name)} aria-invalid={!!errors.name} />
                  </Field>
                  {pro && (
                    <Field id="societe" label="Société" error={errors.company}>
                      <input id="societe" value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" maxLength={80} className={input(errors.company)} aria-invalid={!!errors.company} />
                    </Field>
                  )}
                  <Field id="tel" label="Téléphone" error={errors.phone}>
                    <input id="tel" value={phone} onChange={(e) => { const v = e.target.value; setPhone(v); if (whatsapp === phone) setWhatsapp(v); }} type="tel" autoComplete="tel" placeholder="+221 77 123 45 67" maxLength={24} className={input(errors.phone)} aria-invalid={!!errors.phone} />
                  </Field>
                  {pro && (
                    <Field id="whatsapp" label="WhatsApp" hint="Nous vous écrivons à ce numéro." error={errors.whatsapp}>
                      <input id="whatsapp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} type="tel" placeholder="+221 77 123 45 67" maxLength={24} className={input(errors.whatsapp)} aria-invalid={!!errors.whatsapp} />
                    </Field>
                  )}
                  <Field id="email" label="E-mail" hint="Facultatif." error={errors.email}>
                    <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" placeholder="nom@exemple.com" maxLength={80} className={input(errors.email)} aria-invalid={!!errors.email} />
                  </Field>
                  <Field id="pays" label="Pays" hint="Il décide des produits, des prix et de la devise affichés." error={errors.country}>
                    <select id="pays" value={country} onChange={(e) => setCountry(e.target.value)} className={input(errors.country)} aria-invalid={!!errors.country}>
                      <option value="">Choisir un pays</option>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}

              {step === 3 && (
                <div className="mt-3">
                  <p className="text-[16px] leading-[1.6] text-fg-dim">Comment retrouverez-vous votre compte ? Aucun SMS payant : la connexion se fait avec votre numéro ou votre e-mail.</p>
                  <div role="radiogroup" aria-label="Choix de connexion" className="mt-5 space-y-3">
                    <Choice selected={login === 'tel'} onClick={() => setLogin('tel')} icon={<IoCallOutline size={22} />} title="Numéro de téléphone" detail={`Votre compte est retrouvé avec le ${phone.trim()}.`} />
                    <Choice selected={login === 'email'} onClick={() => setLogin('email')} icon={<IoMailOutline size={22} />} title="Adresse e-mail" detail="Avec votre e-mail — aucun frais de SMS." />
                  </div>
                  {login === 'email' && (
                    <div className="mt-5">
                      <Field id="email-connexion" label="Votre e-mail" error={errors.email}>
                        <input id="email-connexion" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" placeholder="nom@exemple.com" maxLength={80} className={input(errors.email)} aria-invalid={!!errors.email} />
                      </Field>
                    </div>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="mt-3">
                  <p className="text-[16px] leading-[1.6] text-fg-dim">Dernière étape, facultative : faites découvrir Tropicaura à vos proches sur WhatsApp — gratuit.</p>
                  <button type="button" onClick={share} className="press mt-5 inline-flex h-12 items-center gap-2.5 rounded-full border border-leaf px-6 text-[16px] font-extrabold text-leaf hover:bg-leaf-wash">
                    <IoLogoWhatsapp size={20} /> Partager sur WhatsApp
                  </button>
                </div>
              )}

              <div className="mt-9 flex gap-3">
                {step > 1 && (
                  <button type="button" onClick={() => { setErrors({}); setStep((step - 1) as Step); }} className="press h-13 h-[52px] flex-1 rounded-full border border-line px-6 text-[16px] font-bold text-fg-dim hover:text-fg">
                    Retour
                  </button>
                )}
                <button type="submit" className="press h-[52px] flex-[2] rounded-full bg-leaf px-6 text-[16px] font-extrabold text-on-leaf hover:brightness-110">
                  {step < 4 ? 'Continuer' : 'Créer mon compte'}
                </button>
              </div>
            </motion.form>
          </AnimatePresence>
        </div>

        {/* Visuel : quelques produits de l'étal, sur la lueur de la marque. */}
        <div aria-hidden className="relative h-[560px] overflow-hidden rounded-card-xl border border-line">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 60% at 40% 45%, rgba(168,213,79,0.28), transparent 70%), radial-gradient(60% 50% at 70% 70%, rgba(245,195,68,0.22), transparent 70%)' }} />
          {catalog.products.slice(0, 5).map((p, i) => (
            <img key={p.id} src={p.image} alt="" className="absolute object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]" style={{ width: [240, 170, 140, 120, 110][i], left: ['14%', '52%', '8%', '60%', '34%'][i], top: ['12%', '22%', '56%', '60%', '40%'][i], transform: `rotate(${[-8, 12, -14, 6, 0][i]}deg)` }} />
          ))}
          <p className="absolute bottom-8 left-8 font-label text-[44px] font-black leading-none tracking-[0.08em] text-fg">TROPICAURA</p>
        </div>
      </div>
    </PageShell>
  );
}
