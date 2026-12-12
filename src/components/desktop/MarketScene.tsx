const FADE = 'linear-gradient(180deg, #000 0%, #000 56%, rgba(0,0,0,0.5) 78%, transparent 100%)';

/** Décor du Marché, bord à bord sous la barre du haut ; son bas se fond dans la page, comme Commandes. */
export function MarketScene() {
  return (
    <div aria-hidden className="market-scene pointer-events-none absolute inset-x-0 top-[76px] z-[1] overflow-hidden" style={{ WebkitMaskImage: FADE, maskImage: FADE }}>
      <img src="/rayons/marche-ordinateur.webp" alt="" width={1672} height={941} fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: '50% 62%' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(5,7,10,0.45) 0%, rgba(5,7,10,0) 30%, rgba(5,7,10,0) 36%, rgba(5,7,10,0.62) 74%, rgba(5,7,10,0.8) 100%)' }} />
    </div>
  );
}
