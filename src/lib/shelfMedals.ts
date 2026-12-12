import { photoUrl } from './tower';

const MEDALS = new Set(['tout', 'saison', 'fruits', 'legumes', 'agrumes', 'rouges', 'exotiques', 'seches', 'transformes', 'aromates']);

type ShelfPhoto = Parameters<typeof photoUrl>[0];

/** Médaillon du rayon (même famille que le suivi de commande) ; une photo envoyée par l'équipe depuis la tour passe en premier. */
export function shelfMedal(id: string, photo: ShelfPhoto): string | null {
  if (photo && 'url' in photo) return null;
  return MEDALS.has(id) ? `/rayons/rayon-${id}.webp` : null;
}
