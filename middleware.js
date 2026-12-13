// Une seule adresse pour tout le monde : tropicaura-site.vercel.app.
// Sur téléphone, cette adresse sert l'application web (la version mobile) sans changer d'adresse :
// la page et ses fichiers viennent de l'application, mais l'adresse affichée reste celle du site.
// Avant, le téléphone était renvoyé vers tropicaura-app.vercel.app.
//
// Qui reçoit quoi :
//  - le cookie `tropicaura_vue` décide s'il existe (« app » ou « site ») : la page le pose
//    elle-même selon la largeur de l'écran (index.html du site, index.html de l'application) ;
//  - sinon, un téléphone (d'après son navigateur) reçoit l'application, dès la première page.
// Middleware de routage Vercel : il s'exécute avant les fichiers du site.

export const APP_ORIGIN = 'https://tropicaura-app.vercel.app';
export const VIEW_COOKIE = 'tropicaura_vue';

const PHONE = /iPhone|iPod|Android.+Mobile|Windows Phone|Mobile Safari/i;

export function viewOf(cookieHeader, userAgent) {
  const m = (cookieHeader || '').match(new RegExp(`(?:^|;\\s*)${VIEW_COOKIE}=(app|site)(?:;|$)`));
  if (m) return m[1];
  return PHONE.test(userAgent || '') ? 'app' : 'site';
}

/** Fichiers de l'application servis quel que soit l'appareil (le site n'en a pas). */
const APP_ONLY = new Set(['/sw.js', '/manifest.webmanifest', '/icone-192.png', '/icone-512.png', '/icone-iphone.png', '/badge-96.png']);

export default function middleware(request) {
  const url = new URL(request.url);
  // Cache hors ligne de l'application : sa demande ne porte pas toujours la signature du
  // téléphone, et le site répondrait par sa page (refusée par le navigateur).
  const view = APP_ONLY.has(url.pathname)
    ? 'app'
    : viewOf(request.headers.get('cookie'), request.headers.get('user-agent'));
  if (view !== 'app') return new Response(null, { headers: { 'x-middleware-next': '1' } });
  return new Response(null, {
    headers: { 'x-middleware-rewrite': APP_ORIGIN + url.pathname + url.search },
  });
}
