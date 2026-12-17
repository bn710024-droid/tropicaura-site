import type { JourneyImages } from '../../components/suivi/Journey';
import { sceneUrl, type TowerScenes } from '../tower';

/** Images du suivi immersif, servies par le site (`public/suivi/v2/`). */
const V2 = '/suivi/v2';
const desktop = {
  validee: `${V2}/validee-ordi.webp`,
  preparation: `${V2}/preparation-ordi.webp`,
  route: `${V2}/route-ordi.webp`,
  ciel: `${V2}/ciel-ordi.webp`,
  mer: `${V2}/mer-ordi.webp`,
  livree: `${V2}/livree-ordi.webp`,
};

export const JOURNEY_IMAGES: JourneyImages = {
  plates: { desktop, mobile: desktop },
  boxOpen: `${V2}/boite-ouverte.webp`,
  boxFront: `${V2}/boite-avant.webp`,
  lid: `${V2}/couvercle.webp`,
  boxClosed: `${V2}/boite-fermee.webp`,
  seal: `${V2}/sceau.webp`,
  moto: `${V2}/moto.webp`,
  plane: `${V2}/avion.webp`,
  ship: `${V2}/bateau.webp`,
  medals: {
    validee: `${V2}/medaille-validee.webp`,
    preparation: `${V2}/medaille-preparation.webp`,
    moto: `${V2}/medaille-moto.webp`,
    avion: `${V2}/medaille-avion.webp`,
    bateau: `${V2}/medaille-bateau.webp`,
    livree: `${V2}/medaille-livree.webp`,
  },
};

/** Fonds du suivi : ceux réglés dans la tour (ordinateur) remplacent ceux du site. */
export function journeyImagesOf(scenes: TowerScenes | undefined): JourneyImages {
  const own = Object.fromEntries(Object.keys(desktop).flatMap((id) => {
    const url = sceneUrl(scenes, 'steps', id);
    return url ? [[id, url]] : [];
  }));
  if (Object.keys(own).length === 0) return JOURNEY_IMAGES;
  const plates = { ...desktop, ...own };
  return { ...JOURNEY_IMAGES, plates: { desktop: plates, mobile: plates } };
}

export const JOURNEY_FONTS = { poster: '"Big Shoulders", "Arial Narrow", sans-serif', display: 'Fraunces, Georgia, serif', sans: 'Manrope, system-ui, sans-serif', bold: 'Manrope, system-ui, sans-serif' };

/** Une scène complète n'est jouée qu'une fois par commande et par étape (même liste que l'application). */
const KEY = 'tropicaura-scenes';
function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}
export const scenePlayed = (key: string) => read().includes(key);
export function markScenePlayed(key: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...read().filter((k) => k !== key), key].slice(-200)));
  } catch {
    // Stockage indisponible : la scène se rejouera, sans gêne.
  }
}

/** Photos à faire tomber : 2 ou 3 par produit selon la quantité, 18 au plus, en alternant les produits. */
export function cascadeOf(lines: { src: string; qty: number }[], max = 18): string[] {
  const per = lines.map((l) => Math.max(1, Math.min(3, Math.ceil(l.qty / 3) + 1)));
  const out: string[] = [];
  for (let round = 0; round < 3 && out.length < max; round++) {
    lines.forEach((l, i) => {
      if (round < per[i] && out.length < max) out.push(l.src);
    });
  }
  return out;
}
