import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { BrandLogo } from '../components/BrandLogo';

/** Écran plein écran de la première visite : particulier, ou grossiste / importateur. */
export function VisitorChoice() {
  const { setVisitor } = useStore();
  const navigate = useNavigate();
  // Après le choix de l'espace, on arrive TOUJOURS sur le Marché.
  const choose = (v: 'b2c' | 'b2b') => {
    setVisitor(v);
    navigate('/', { replace: true });
  };
  const options = [
    { id: 'b2c' as const, title: 'Je suis un particulier', detail: 'Produits séchés et transformés, livrés chez vous.', tone: 'bg-leaf text-on-leaf' },
    { id: 'b2b' as const, title: 'Je suis grossiste ou importateur', detail: 'Offres avion et bateau, prix EXW / FOB, demandes et programmes.', tone: 'bg-star text-bg-deep' },
  ];
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 py-12">
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 50% at 50% 30%, rgba(94,78,31,0.55), transparent 70%)' }} />
      <div className="relative mb-10">
        <BrandLogo />
      </div>
      <h1 className="relative text-center font-display text-[32px] leading-[1.08] lg:text-[48px]">Bienvenue chez TROPICAURA</h1>
      <p className="relative mt-3 max-w-[420px] text-center text-[15px] leading-[22px] text-fg-dim">Dites-nous qui vous êtes : nous vous montrons le bon catalogue et les bons prix.</p>
      <div className="relative mt-9 grid w-full max-w-[880px] grid-cols-1 gap-4 lg:grid-cols-2">
        {options.map((o, i) => (
          <motion.button
            key={o.id}
            type="button"
            onClick={() => choose(o.id)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.97 }}
            className="flex min-h-[180px] flex-col justify-between rounded-[30px] border border-line-strong bg-surface p-7 text-left backdrop-blur"
          >
            <span>
              <span className="block font-display text-[26px] leading-[1.1]">{o.title}</span>
              <span className="mt-2.5 block text-[14.5px] leading-[21px] text-fg-dim">{o.detail}</span>
            </span>
            <span className={`mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-full px-5 text-[14.5px] font-extrabold ${o.tone}`}>Entrer →</span>
          </motion.button>
        ))}
      </div>
    </main>
  );
}
