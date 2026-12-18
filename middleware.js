// Une seule adresse pour tout le monde. Middleware de routage Vercel : il s'exécute avant les
// fichiers du site.
//
// Deux couches :
//  - la VITRINE (api/vitrine.js) : les pages publiques, rendues sur le serveur, identiques sur
//    téléphone et sur ordinateur, sans compte. C'est ce que voient les moteurs de recherche et tout
//    nouveau visiteur : accueil, produits, rayons, origines, espace pro, pages d'information, dans
//    les 8 langues ;
//  - la BOUTIQUE : l'application (téléphone) ou le site (ordinateur), pour acheter et suivre ses
//    commandes. On y entre par `/boutique` (boutons de la vitrine), qui pose le cookie `tropicaura_vue`.
//
// Qui reçoit quoi :
//  - les adresses propres à la vitrine (pro, rayon, origine, langues…) : toujours la vitrine ;
//  - l'accueil `/` et `/produit/…` : la boutique pour qui y est déjà entré (cookie), la vitrine sinon ;
//  - le reste (panier, commande, compte, fichiers…) : la boutique, comme avant. Le cookie
//    `tropicaura_vue` dit laquelle (« app » ou « site ») ; sans lui, un téléphone reçoit l'application.

export const APP_ORIGIN = 'https://tropicaura-app.vercel.app';
export const VIEW_COOKIE = 'tropicaura_vue';

const PHONE = /iPhone|iPod|Android.+Mobile|Windows Phone|Mobile Safari/i;
const YEAR = 31536000;

export function viewOf(cookieHeader, userAgent) {
  const m = (cookieHeader || '').match(new RegExp(`(?:^|;\\s*)${VIEW_COOKIE}=(app|site)(?:;|$)`));
  if (m) return m[1];
  return PHONE.test(userAgent || '') ? 'app' : 'site';
}
const hasView = (cookieHeader) => new RegExp(`(?:^|;\\s*)${VIEW_COOKIE}=(app|site)(?:;|$)`).test(cookieHeader || '');

/** Fichiers de l'application servis quel que soit l'appareil (le site n'en a pas). */
const APP_ONLY = new Set(['/sw.js', '/manifest.webmanifest', '/icone-192.png', '/icone-512.png', '/icone-iphone.png', '/badge-96.png']);
/** Toujours servis par le site lui-même, même sur téléphone (vitrine, fonctions, images optimisées). */
const SITE_ONLY = /^\/(?:vitrine\/|api\/|_vercel\/)/;
/** Fichiers publics de référencement. */
const SEO_FILES = { '/sitemap.xml': 'sitemap', '/robots.txt': 'robots', '/llms.txt': 'llms', '/flux/google-senegal.xml': 'flux-sn', '/flux/google-international.xml': 'flux-monde' };
/** Adresses qui n'existent que dans la vitrine. */
const VITRINE_ONLY = /^\/(?:(?:en|es|it|pt|ar|nl|de)(?:\/.*)?|pro(?:\/.*)?|rayon\/[^/]+|origine\/[^/]+|marche\/[^/]+|campagnes|a-propos|livraison|paiement|contact|conditions-export|qualite)\/?$/;
/** Adresses partagées : vitrine pour un nouveau visiteur, boutique pour qui y est entré. */
const SHARED = /^\/(?:|produit\/[a-z0-9-]{1,80}\/?)$/;

/**
 * Verrou avant lancement (voir api/_vitrine/launch.js) : tant que TROPICAURA_LANCE n'est pas « oui »,
 * toutes les réponses (boutique, application, fichiers) disent aux moteurs de ne rien indexer.
 */
export const launched = () => String((typeof process !== 'undefined' && process.env && process.env.TROPICAURA_LANCE) || '').trim().toLowerCase() === 'oui';
const CLOSED = { 'X-Robots-Tag': 'noindex, nofollow, noarchive, noimageindex' };
const closed = () => (launched() ? {} : CLOSED);

const next = () => new Response(null, { headers: { 'x-middleware-next': '1', ...closed() } });
const rewrite = (to) => new Response(null, { headers: { 'x-middleware-rewrite': to, ...closed() } });

/** Entrée dans la boutique : `vers` = `marche` ou `produit:<id>`, `espace` = particulier | pro. */
export function boutiqueTarget(params, view) {
  const vers = String(params.get('vers') || 'marche');
  const espace = params.get('espace') === 'pro' ? 'pro' : 'particulier';
  const id = (vers.match(/^produit:([a-z0-9-]{1,80})$/) || [])[1];
  if (view === 'app') return id ? `/?ouvrir=${encodeURIComponent(`produit:${id}`)}` : '/';
  return id ? `/produit/${id}?espace=${espace}` : `/?espace=${espace}`;
}

export default function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const cookie = request.headers.get('cookie');
  const ua = request.headers.get('user-agent');

  // Futur domaine : les anciennes adresses *.vercel.app renvoient (301) vers l'adresse officielle.
  const canonical = (typeof process !== 'undefined' && process.env && process.env.CANONICAL_ORIGIN) || '';
  if (canonical && url.hostname.endsWith('.vercel.app') && !SITE_ONLY.test(path)) {
    return Response.redirect(canonical.replace(/\/+$/, '') + path + url.search, 301);
  }

  if (SITE_ONLY.test(path)) return next();
  if (SEO_FILES[path]) return rewrite(new URL(`/api/vitrine?r=${SEO_FILES[path]}`, url).href);

  if (path === '/boutique') {
    const view = viewOf(cookie, ua);
    return new Response(null, {
      status: 302,
      headers: {
        Location: boutiqueTarget(url.searchParams, view),
        'Set-Cookie': `${VIEW_COOKIE}=${view}; Path=/; Max-Age=${YEAR}; SameSite=Lax; Secure`,
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
      },
    });
  }

  if (VITRINE_ONLY.test(path) || (SHARED.test(path) && !hasView(cookie))) {
    return rewrite(new URL(`/api/vitrine?p=${encodeURIComponent(path)}`, url).href);
  }

  // Boutique, comme avant.
  const view = APP_ONLY.has(path) ? 'app' : viewOf(cookie, ua);
  if (view !== 'app') return next();
  return rewrite(APP_ORIGIN + path + url.search);
}
