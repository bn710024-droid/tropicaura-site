/**
 * VITRINE — pages publiques de Tropicaura, rendues sur le serveur, pour les visiteurs et les moteurs
 * de recherche : même page sur téléphone et sur ordinateur, sans compte, en quatre langues.
 *
 * Le contenu vient tout entier de la tour de contrôle (`/api/catalog?v=2&seo=1&espace=…`) : elle
 * décide quelles pages existent (règles dans tour/shared/seo.js). Ici, on ne fait qu'afficher.
 *
 *   /api/vitrine?p=/produit/baobab     une page (le middleware y envoie les adresses publiques)
 *   /api/vitrine?r=sitemap             plan du site (avec les versions de langue)
 *   /api/vitrine?r=robots              robots.txt
 *   /api/vitrine?r=llms                llms.txt (résumé pour les assistants IA)
 *   /api/vitrine?r=flux-sn|flux-monde  flux Google Merchant Center (F CFA, dollars)
 */
import { LAUNCHED, CLOSED_ROBOTS } from './_vitrine/launch.js';
import { renderPage, renderNotFound, boutiqueLink } from './_vitrine/render.js';
import { UI } from './_vitrine/i18n.js';

const TOWER = (process.env.TOWER_URL || process.env.VITE_CONTROL_TOWER_URL || 'https://tropicaura-tour.vercel.app').replace(/\/+$/, '');
const FRESH_MS = 60_000;
let memo = null;

/** Plans des deux espaces, gardés une minute ; la tour injoignable, on garde le dernier. */
async function plans() {
  if (memo && Date.now() - memo.at < FRESH_MS) return memo.data;
  try {
    const get = async (space) => {
      const r = await fetch(`${TOWER}/api/catalog?v=2&seo=1&espace=${space}`, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(`tour ${r.status}`);
      return r.json();
    };
    const [b2c, b2b] = await Promise.all([get('b2c'), get('b2b')]);
    const data = { site: b2c.site, pages: [...b2c.pages, ...b2b.pages] };
    memo = { at: Date.now(), data };
    return data;
  } catch (err) {
    if (memo) return memo.data;
    throw err;
  }
}

function contextOf(data) {
  const byPath = new Map(data.pages.map((p) => [p.path, p]));
  const homeOf = (space, lang) => data.pages.find((p) => p.type === 'home' && p.space === space && p.lang === lang)?.path ?? null;
  const crumbs = (page) => {
    const home = homeOf(page.space, page.lang);
    const u = UI[page.lang];
    const out = [{ name: page.space === 'b2b' ? `${u.accueil} · ${u.prosShort}` : u.accueil, path: home ?? '/' }];
    if (page.type === 'home') return out;
    if (page.type === 'product' && page.category) out.push({ name: page.category.label, path: page.category.path });
    const name = page.product?.name ?? page.category?.label ?? page.origin?.name ?? page.market?.name ?? page.page?.title ?? (page.type === 'campaigns' ? u.export.calendrier : page.title);
    out.push({ name, path: page.path });
    return out;
  };
  return {
    byPath,
    ctx: { site: data.site, opts: { optimize: !!process.env.VERCEL }, homeOf, crumbs, homeNav: (lang) => data.pages.find((p) => p.type === 'home' && p.space === 'b2c' && p.lang === lang)?.nav ?? {} },
  };
}

const xml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

function sitemap(data) {
  const url = data.site.url;
  const rows = data.pages.map((p) => {
    const alts = Object.entries(p.alternates ?? {});
    const links = alts.length > 1 ? [...alts.map(([l, path]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${xml(url + path)}"/>`), `<xhtml:link rel="alternate" hreflang="x-default" href="${xml(url + (p.alternates.en ?? p.alternates.fr ?? p.path))}"/>`].join('') : '';
    const image = p.type === 'product' && p.product?.photo ? `<image:image><image:loc>${xml(p.product.photo)}</image:loc></image:image>` : '';
    return `<url><loc>${xml(url + p.path)}</loc>${links}${image}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`;
}

function robots(data) {
  const priv = ['/panier', '/commander', '/commande/', '/compte', '/commandes', '/profil', '/favoris', '/demande', '/boutique', '/api/'];
  return `User-agent: *\nAllow: /\n${priv.map((p) => `Disallow: ${p}`).join('\n')}\n\nSitemap: ${data.site.url}/sitemap.xml\n`;
}

function llms(data) {
  const fr = data.pages.filter((p) => p.lang === 'fr');
  const list = (type, space) => fr.filter((p) => p.type === type && p.space === space).map((p) => `- [${p.product?.name ?? p.category?.label ?? p.title}](${data.site.url}${p.path}): ${p.description}`).join('\n');
  return `# Tropicaura\n\n> Produits frais, séchés et transformés du Sénégal. Vente aux particuliers (livraison à Dakar et dans le monde) et export en gros de fruits et légumes pour les grossistes et importateurs (prix EXW et FOB, avion ou bateau, dès 500 kg).\n\n## Particuliers\n\n${list('product', 'b2c') || '- (catalogue en préparation)'}\n\n## Grossistes et importateurs\n\n${list('product', 'b2b') || '- (offre export en préparation)'}\n\n## Rayons\n\n${[list('category', 'b2c'), list('category', 'b2b')].filter(Boolean).join('\n') || '-'}\n`;
}

/** Flux Google Merchant Center : produits des particuliers publiés, avec un prix dans la devise du flux. */
function feed(data, currency) {
  const url = data.site.url;
  const items = data.pages.filter((p) => p.type === 'product' && p.space === 'b2c' && p.lang === 'fr').flatMap((p) => {
    const f = (p.product.formats ?? []).find((x) => x.prices[currency]);
    if (!f || !p.product.photo) return [];
    return [`<item><g:id>${xml(`${p.product.id}-${currency}`)}</g:id><title>${xml(`${p.product.name}${f.grams ? ` ${f.grams >= 1000 ? `${f.grams / 1000} kg` : `${f.grams} g`}` : ''}${p.product.origin ? ` — ${p.product.origin}` : ''}`)}</title><description>${xml(p.product.description)}</description><link>${xml(url + p.path)}</link><g:image_link>${xml(p.product.photo)}</g:image_link><g:availability>in_stock</g:availability><g:price>${f.prices[currency]} ${currency}</g:price><g:brand>Tropicaura</g:brand><g:condition>new</g:condition><g:identifier_exists>no</g:identifier_exists></item>`];
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Tropicaura ${currency}</title><link>${xml(url)}</link><description>Tropicaura — ${currency === 'XOF' ? 'Sénégal' : 'international'}</description>\n${items.join('\n')}\n</channel></rss>\n`;
}

export default async function handler(req, res) {
  const q = req.query ?? {};
  let data;
  try {
    data = await plans();
  } catch {
    // Tour injoignable : l'accueil et les fiches ouvrent la boutique, comme avant la vitrine.
    const path = `/${String(q.p ?? '').replace(/^\/+/, '')}`;
    const shop = path === '/' ? 'marche' : (path.match(/^\/produit\/([a-z0-9-]{1,80})\/?$/) || [])[1];
    res.setHeader('Cache-Control', 'no-store');
    if (shop) {
      res.setHeader('Location', boutiqueLink(shop === 'marche' ? 'marche' : `produit:${shop}`, String(shop).endsWith('-pro') ? 'b2b' : 'b2c'));
      return res.status(302).end();
    }
    res.setHeader('Retry-After', '60');
    return res.status(503).send('Service momentanément indisponible.');
  }
  const send = (status, type, body, cache = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400') => {
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', cache);
    // Avant le lancement : rien n'est indexé (voir _vitrine/launch.js).
    if (!LAUNCHED) {
      res.setHeader('X-Robots-Tag', CLOSED_ROBOTS);
      if (typeof body === 'string') body = body.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="${CLOSED_ROBOTS}">`);
    }
    return res.status(status).send(body);
  };
  const route = String(q.r ?? '');
  // Avant le lancement : ni plan du site, ni résumé pour les IA, ni flux marchands.
  if (!LAUNCHED && route === 'robots') return send(200, 'text/plain; charset=utf-8', 'User-agent: *\nAllow: /\n');
  if (!LAUNCHED && ['sitemap', 'llms', 'flux-sn', 'flux-monde'].includes(route)) return send(404, 'text/plain; charset=utf-8', 'Not available yet.\n', 'public, max-age=0, s-maxage=60');
  if (route === 'sitemap') return send(200, 'application/xml; charset=utf-8', sitemap(data));
  if (route === 'robots') return send(200, 'text/plain; charset=utf-8', robots(data));
  if (route === 'llms') return send(200, 'text/plain; charset=utf-8', llms(data));
  if (route === 'flux-sn') return send(200, 'application/xml; charset=utf-8', feed(data, 'XOF'));
  if (route === 'flux-monde') return send(200, 'application/xml; charset=utf-8', feed(data, 'USD'));

  const path = `/${String(q.p ?? '').replace(/^\/+/, '').replace(/\/+$/, '')}`;
  const { byPath, ctx } = contextOf(data);
  const page = byPath.get(path);
  res.setHeader('Vary', 'Accept-Encoding');
  if (page) return send(200, 'text/html; charset=utf-8', renderPage(page, ctx));
  // Produit de la boutique qui n'a pas (encore) de page publique : on l'ouvre dans la boutique.
  const shop = path.match(/^\/produit\/([a-z0-9-]{1,80})$/);
  if (shop) {
    res.setHeader('X-Robots-Tag', 'noindex');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    res.setHeader('Location', boutiqueLink(`produit:${shop[1]}`, shop[1].endsWith('-pro') ? 'b2b' : 'b2c'));
    return res.status(302).end();
  }
  const lang = ['en', 'es', 'it', 'pt', 'ar', 'nl', 'de'].find((l) => path === `/${l}` || path.startsWith(`/${l}/`)) ?? 'fr';
  res.setHeader('X-Robots-Tag', 'noindex');
  return send(404, 'text/html; charset=utf-8', renderNotFound(lang, ctx), 'public, max-age=0, s-maxage=60');
}
