export function BrandLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  return (
    <span className={`font-label font-black uppercase tracking-wider text-fg ${dim}`}>
      TROPIC<span className="text-leaf">AURA</span>
    </span>
  );
}
