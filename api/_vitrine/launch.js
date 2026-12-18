/**
 * VERROU AVANT LANCEMENT. Tant que Tropicaura n'est pas lancé, le site reste invisible aux moteurs
 * de recherche et aux assistants IA : chaque page porte « noindex, nofollow », le plan du site,
 * llms.txt et les flux Google Merchant ne sont pas servis, robots.txt n'annonce aucun plan.
 * Les visiteurs qui ont l'adresse voient tout normalement.
 *
 * Pour lancer : dans Vercel (projet du site), variable d'environnement TROPICAURA_LANCE = oui,
 * puis redéployer. Rien d'autre à changer.
 */
export const LAUNCHED = String(process.env.TROPICAURA_LANCE ?? '').trim().toLowerCase() === 'oui';
export const CLOSED_ROBOTS = 'noindex, nofollow, noarchive, noimageindex';
