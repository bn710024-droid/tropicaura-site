/**
 * Rendu HTML des pages publiques (vitrine) à partir du plan publié par la tour. Tout le texte est
 * échappé ; aucune donnée qui n'est pas dans le plan n'est affichée ; les données structurées
 * décrivent exactement ce qui est visible (rien d'inventé : pas de prix pro, pas d'avis).
 */
import { CSS } from './css.js';
import { UI } from './i18n.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SKIP = { fr: 'Aller au contenu', en: 'Skip to content', es: 'Ir al contenido', it: 'Vai al contenuto', pt: 'Ir para o conteúdo', ar: 'انتقل إلى المحتوى', nl: 'Naar de inhoud', de: 'Zum Inhalt' };
const LANG_LABEL = { fr: 'Français', en: 'English', es: 'Español', it: 'Italiano', pt: 'Português', ar: 'العربية', nl: 'Nederlands', de: 'Deutsch' };
const HREFLANG = { fr: 'fr', en: 'en', es: 'es', it: 'it', pt: 'pt', ar: 'ar', nl: 'nl', de: 'de' };

/** Photo optimisée par Vercel (AVIF/WebP à la bonne taille) en ligne ; telle quelle ailleurs. */
export function img(src, width, opts) {
  if (!src) return '';
  if (!opts?.optimize) return src;
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}
const srcset = (src, opts, widths = [320, 640, 1080]) => (opts?.optimize && src ? widths.map((w) => `${img(src, w, opts)} ${w}w`).join(', ') : '');

const money = (amount, currency, lang) => {
  if (!amount) return '';
  const locale = UI[lang]?.locale ?? 'fr-FR';
  if (currency === 'XOF') return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount)}\u00a0F\u00a0CFA`;
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
};
const content = (f, u) => (f.grams ? (f.grams >= 1000 ? `${f.grams / 1000}\u00a0kg` : `${f.grams}\u00a0g`) : '');

/** Lien vers la boutique (application ou site) : la vitrine ne sait pas vendre, la boutique si. */
export const boutiqueLink = (target, space) => `/boutique?vers=${encodeURIComponent(target)}&espace=${space === 'b2b' ? 'pro' : 'particulier'}`;

function card(c, lang, opts) {
  const u = UI[lang];
  const first = (c.formats ?? [])[0];
  const price = first ? (first.prices.XOF ? money(first.prices.XOF, 'XOF', lang) : money(first.prices.USD, 'USD', lang)) : '';
  const sub = c.pro ? u.export.statut[c.pro.status] ?? '' : first ? `${first.label}${content(first) ? ` · ${content(first)}` : ''}` : '';
  return `<a class="card" href="${esc(c.path)}" style="${c.tint ? `--tint:${esc(c.tint)}33` : ''}">
<div class="ph">${c.photo ? `<img src="${esc(img(c.photo, 480, opts))}" ${srcset(c.photo, opts, [240, 480]) ? `srcset="${esc(srcset(c.photo, opts, [240, 480]))}" sizes="(min-width:1080px) 280px, 45vw"` : ''} alt="${esc(`${c.name}${c.origin ? ` — ${c.origin}` : ''}`)}" width="480" height="480" loading="lazy" decoding="async">` : ''}</div>
<div class="tx"><h3>${esc(c.name)}</h3><p class="o">${esc([c.variety, c.origin].filter(Boolean).join(' · '))}</p>${price ? `<p class="pr">${esc(price)} <small>${esc(sub)}</small></p>` : sub ? `<p class="pr"><small>${esc(sub)}</small></p>` : ''}</div></a>`;
}
const grid = (list, lang, opts) => `<div class="grid">${list.map((c) => card(c, lang, opts)).join('')}</div>`;

function months(list, lang) {
  const u = UI[lang];
  if (!list?.length) return '';
  const on = new Set(list);
  return `<div class="mo" aria-label="${esc(u.saison)} : ${esc(list.length === 12 ? u.touteAnnee : list.map((m) => u.moisLong[m - 1]).join(', '))}">${u.mois.map((m, i) => `<span class="${on.has(i + 1) ? 'on' : ''}" aria-hidden="true">${esc(m.slice(0, 1).toUpperCase())}</span>`).join('')}</div>`;
}

function header(page, ctx) {
  const { lang, space } = page;
  const u = UI[lang];
  const other = (s) => ctx.homeOf(s, lang) ?? ctx.homeOf(s, 'fr');
  const langs = (ctx.site.languages ?? ['fr']).map((l) => [l, page.alternates?.[l] ?? ctx.homeOf(space, l) ?? ctx.homeOf('b2c', l)]).filter(([, p]) => p);
  return `<a class="skip" href="#main">${SKIP[lang] ?? SKIP.fr}</a>
<header class="hd"><div class="w">
<a class="logo" href="${esc(ctx.homeOf(space, lang) ?? '/')}" aria-label="Tropicaura">Tropicaura</a>
<nav class="sp" aria-label="${esc(u.particuliers)} / ${esc(u.prosShort)}"><a href="${esc(other('b2c'))}"${space === 'b2c' ? ' aria-current="page"' : ''}>${esc(u.particuliers)}</a><a href="${esc(other('b2b'))}"${space === 'b2b' ? ' aria-current="page"' : ''}>${esc(u.prosShort)}</a></nav>
<span class="grow"></span>
${langs.length > 1 ? `<details class="lg"><summary aria-label="${esc(u.langues)}">${esc(lang.toUpperCase())} ▾</summary><div>${langs.map(([l, p]) => `<a href="${esc(p)}" hreflang="${HREFLANG[l]}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${esc(LANG_LABEL[l])}</a>`).join('')}</div></details>` : ''}
<a class="btn sm" href="${esc(boutiqueLink('marche', space))}" rel="nofollow">${esc(u.boutique)}</a>
</div></header>`;
}

function footer(page, ctx) {
  const { lang, space } = page;
  const u = UI[lang];
  const org = ctx.site.organization;
  const nav = page.nav ?? {};
  const col = (title, links) => (links.length ? `<div><h3>${esc(title)}</h3>${links.join('')}</div>` : '');
  const contact = [
    org.whatsapp ? `<a href="https://wa.me/${esc(org.whatsapp.replace(/\D/g, ''))}" rel="nofollow">WhatsApp ${esc(org.whatsapp)}</a>` : '',
    org.phone ? `<a href="tel:${esc(org.phone.replace(/[^\d+]/g, ''))}">${esc(org.phone)}</a>` : '',
    org.email ? `<a href="mailto:${esc(org.email)}">${esc(org.email)}</a>` : '',
    org.address.city ? `<span>${esc([org.address.street, org.address.city].filter(Boolean).join(', '))}</span>` : '',
  ].filter(Boolean);
  return `<footer class="ft"><div class="w">
<div><a class="logo" href="${esc(ctx.homeOf(space, lang) ?? '/')}">Tropicaura</a><p style="margin-top:10px;max-width:34ch">${esc(u.pied)}</p></div>
${col(u.rayons, (nav.categories ?? []).map((c) => `<a href="${esc(c.path)}">${esc(c.label)}</a>`))}
${col(u.infos, [...(nav.infos ?? []).map((i) => `<a href="${esc(i.path)}">${esc(i.title)}</a>`), ...(nav.origins ?? []).map((o) => `<a href="${esc(o.path)}">${esc(o.name)}</a>`), ...(nav.markets ?? []).map((m) => `<a href="${esc(m.path)}">${esc(m.name)}</a>`)])}
${col(u.contact, contact)}
</div></footer>`;
}

// ───────────── Données structurées (schema.org)
function jsonLd(page, ctx) {
  const abs = (p) => `${ctx.site.url}${p === '/' ? '/' : p}`;
  const org = ctx.site.organization;
  const graph = [];
  const orgNode = {
    '@type': 'Organization', '@id': `${ctx.site.url}/#organisation`, name: org.name, url: `${ctx.site.url}/`,
    ...(org.email ? { email: org.email } : null),
    ...(org.phone || org.whatsapp ? { telephone: org.phone || org.whatsapp } : null),
    ...(org.address.city ? { address: { '@type': 'PostalAddress', ...(org.address.street ? { streetAddress: org.address.street } : null), addressLocality: org.address.city, addressCountry: org.address.country } } : null),
    ...(org.sameAs.length ? { sameAs: org.sameAs } : null),
  };
  graph.push(orgNode);
  if (page.type === 'home') graph.push({ '@type': 'WebSite', '@id': `${ctx.site.url}/#site`, url: `${ctx.site.url}/`, name: 'Tropicaura', inLanguage: page.lang, publisher: { '@id': orgNode['@id'] } });
  const crumbs = ctx.crumbs(page);
  if (crumbs.length > 1) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })) });
  if (page.type === 'product') {
    const p = page.product;
    const node = {
      '@type': 'Product', name: p.name, description: p.description, ...(p.photo ? { image: [p.photo] } : null),
      brand: { '@type': 'Brand', name: 'Tropicaura' }, url: abs(page.path),
      ...(p.origin ? { countryOfOrigin: p.origin } : null),
      ...(p.variety ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'variety', value: p.variety }] } : null),
    };
    // Particuliers seulement : les prix visibles sur la page, par zone. Jamais de prix pro.
    if (page.space === 'b2c') {
      const offers = [];
      for (const f of p.formats ?? []) {
        if (f.prices.XOF) offers.push({ '@type': 'Offer', name: f.label, price: f.prices.XOF, priceCurrency: 'XOF', availability: 'https://schema.org/InStock', url: abs(page.path), eligibleRegion: { '@type': 'Country', name: 'SN' }, seller: { '@id': orgNode['@id'] } });
        if (f.prices.USD) offers.push({ '@type': 'Offer', name: f.label, price: f.prices.USD, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: abs(page.path), seller: { '@id': orgNode['@id'] } });
      }
      if (offers.length) node.offers = offers;
    }
    graph.push(node);
  }
  if (['category', 'origin', 'home', 'market', 'campaigns'].includes(page.type) && page.products?.length) {
    graph.push({ '@type': 'ItemList', itemListElement: page.products.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(p.path), name: p.name })) });
  }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

// ───────────── Corps de chaque type de page
function homeBody(page, ctx) {
  const { lang, space } = page;
  const u = UI[lang];
  const pro = space === 'b2b';
  const [t1, t2] = pro ? u.heroProTitle : u.heroTitle;
  const trust = pro ? u.confiancePro : u.confiance;
  const teaser = pro ? u.teaserParticulier : u.teaserPro;
  const otherHome = ctx.homeOf(pro ? 'b2c' : 'b2b', lang) ?? ctx.homeOf(pro ? 'b2c' : 'b2b', 'fr');
  const cats = page.nav?.categories ?? [];
  const shots = page.products.filter((c) => c.photo).slice(0, 3);
  return `<section class="hero"><div class="w">
${shots.length ? `<div class="hv" aria-hidden="true">${shots.map((c, i) => `<img src="${esc(img(c.photo, 640, ctx.opts))}" alt="" width="640" height="640"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('')}</div>` : ''}
<div class="copy"><p class="k">${esc(pro ? u.heroProKicker : u.heroKicker)}</p>
<h1 class="poster">${esc(t1)}<br><em>${esc(t2)}</em></h1>
<p class="lead">${esc(page.intro || (pro ? u.heroProBody : u.heroBody))}</p>
<div class="cta"><a class="btn" href="${esc(boutiqueLink('marche', space))}" rel="nofollow">${esc(u.boutique)}</a>${page.products.length ? `<a class="btn g" href="#produits">${esc(u.produits)}</a>` : ''}</div>
</div><div class="trust">${trust.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
</div></section>
${cats.length ? `<section class="s" style="padding-bottom:0"><div class="w"><div class="sh"><h2 class="h">${esc(u.rayons)}</h2></div><div class="ry">${cats.map((c) => `<a href="${esc(c.path)}"><i>${c.image ? `<img src="${esc(img(c.image, 160, ctx.opts))}" alt="" width="70" height="70" loading="lazy">` : ''}</i>${esc(c.label)}</a>`).join('')}</div></div></section>` : ''}
${page.products.length ? `<section class="s" id="produits"><div class="w"><div class="sh"><h2 class="h">${esc(u.produits)}</h2></div>${grid(page.products, lang, ctx.opts)}</div></section>` : ''}
${otherHome ? `<section class="s" style="padding-top:0"><div class="w"><div class="alt"><div><h2>${esc(teaser[0])}</h2><p>${esc(teaser[1])}</p></div><a class="btn g" href="${esc(otherHome)}">${esc(teaser[2])}</a></div></div></section>` : ''}`;
}

function productBody(page, ctx) {
  const { lang, space } = page;
  const u = UI[lang];
  const p = page.product;
  const e = u.export;
  const chips = [
    p.origin ? `<span class="chip">${esc(u.origine)} · ${esc(p.origin)}</span>` : '',
    p.variety ? `<span class="chip">${esc(p.variety)}</span>` : '',
    p.bio ? `<span class="chip a">${esc(u.bio)}</span>` : '',
    p.pro ? `<span class="chip a">${esc(e.statut[p.pro.status] ?? '')}</span>` : '',
  ].join('');
  let detail = '';
  if (space === 'b2c') {
    detail = `<div class="fmt">${(p.formats ?? []).map((f) => `<div><b>${esc(f.label)}${content(f) ? `<small>${esc(u.contenu)} ${esc(content(f))}</small>` : ''}</b><dl>${f.prices.XOF ? `<div><dt>${esc(u.prixSenegal)}</dt><dd>${esc(money(f.prices.XOF, 'XOF', lang))}</dd></div>` : ''}${f.prices.USD ? `<div><dt>${esc(u.prixMonde)}</dt><dd>${esc(money(f.prices.USD, 'USD', lang))}</dd></div>` : ''}</dl></div>`).join('')}</div>`;
    if (p.months?.length) detail += `<div class="box"><h2>${esc(u.saison)}${p.months.length === 12 ? ` · ${esc(u.touteAnnee)}` : ''}</h2>${months(p.months, lang)}</div>`;
  } else {
    const x = p.pro;
    const rows = [
      [e.varietes, x.varieties.join(', ')], [e.calibres, x.calibres.join(', ')], [e.conditionnement, x.packaging], [e.qualite, x.quality],
      [e.port, x.logistics.port], [e.aeroport, x.logistics.airport],
      [e.certificats, [x.globalgap ? 'GlobalGAP' : '', ...x.certificates.map((c) => c.name)].filter(Boolean).join(', ')],
    ].filter(([, v]) => v);
    const fmtDate = (d) => (d ? new Intl.DateTimeFormat(u.locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${d}T12:00:00Z`)) : '');
    const unitOf = (o) => (o.unit === 'conteneur' ? (o.min > 1 ? e.conteneurs : e.conteneur) : e.kg);
    detail = `<div class="box"><h2>${esc(e.fiche)}</h2><dl class="spec">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}${x.campaign.start && x.campaign.end ? `<div><dt>${esc(e.campagne)}</dt><dd>${esc(e.du)} ${esc(fmtDate(x.campaign.start))} ${esc(e.au)} ${esc(fmtDate(x.campaign.end))}</dd></div>` : ''}</dl></div>
<div class="box"><h2>${esc(e.offres)}</h2><table class="of"><thead><tr><th>${esc(e.mode)}</th><th>${esc(e.minimum)}</th><th>${esc(e.zones)}</th></tr></thead><tbody>${x.offers.map((o) => `<tr><td>${esc(o.modeLabel)}</td><td>${o.min ? esc(`${new Intl.NumberFormat(u.locale).format(o.min)} ${unitOf(o)}`) : '—'}</td><td>${esc(o.groups.map((g) => g.label).join(', '))}</td></tr>`).join('')}</tbody></table><p class="note">${esc(e.prix)}${x.programmes ? ` · ${esc(e.programmes)}` : ''}</p></div>`;
  }
  const wa = ctx.site.organization.whatsapp;
  const actions = space === 'b2b'
    ? `<a class="btn" href="${esc(boutiqueLink(`produit:${p.id}`, space))}" rel="nofollow">${esc(u.demande)}</a>${wa ? `<a class="btn g" href="https://wa.me/${esc(wa.replace(/\D/g, ''))}?text=${encodeURIComponent(`${p.name} — ${page.path}`)}" rel="nofollow">${esc(u.whatsapp)}</a>` : ''}`
    : `<a class="btn" href="${esc(boutiqueLink(`produit:${p.id}`, space))}" rel="nofollow">${esc(u.commander)}</a>`;
  return `<div class="w">${crumbs(page, ctx)}<div class="pp">
<div class="pv" style="${p.tint ? `--tint:${esc(p.tint)}55` : ''}">${p.photo ? `<img src="${esc(img(p.photo, 900, ctx.opts))}" ${srcset(p.photo, ctx.opts, [480, 900, 1400]) ? `srcset="${esc(srcset(p.photo, ctx.opts, [480, 900, 1400]))}" sizes="(min-width:920px) 600px, 92vw"` : ''} alt="${esc(`${p.name}${p.origin ? ` — ${p.origin}` : ''}`)}" width="900" height="900" fetchpriority="high">` : ''}</div>
<div><p class="k">${esc(page.category?.label ?? (space === 'b2b' ? u.prosShort : u.produits))}</p><h1 class="ph">${esc(p.name)}</h1><div class="chips">${chips}</div><p class="desc">${esc(p.description)}</p>${detail}<div class="sticky">${actions}</div></div>
</div></div>
${page.related?.length ? `<section class="s" style="padding-top:0"><div class="w"><div class="sh"><h2 class="h">${esc(u.aussi)}</h2>${page.category ? `<a class="btn g sm" href="${esc(page.category.path)}">${esc(u.voirTout)}</a>` : ''}</div>${grid(page.related, lang, ctx.opts)}</div></section>` : ''}`;
}

function listBody(page, ctx, title, intro) {
  const { lang } = page;
  return `<div class="w">${crumbs(page, ctx)}<section class="s" style="padding-top:22px"><h1 class="poster" style="font-size:clamp(44px,8vw,92px)">${esc(title)}</h1>${intro ? `<div class="prose" style="margin-top:18px">${paras(intro)}</div>` : ''}</section>
${grid(page.products ?? [], lang, ctx.opts)}</div><div style="height:clamp(40px,7vw,84px)"></div>`;
}

function campaignsBody(page, ctx) {
  const u = UI[page.lang];
  const monthsOf = (s, e) => {
    const a = new Date(`${s}T12:00:00Z`).getUTCMonth();
    const b = new Date(`${e}T12:00:00Z`).getUTCMonth();
    const out = new Set();
    for (let m = a; ; m = (m + 1) % 12) { out.add(m); if (m === b || out.size > 12) break; }
    return out;
  };
  return `<div class="w">${crumbs(page, ctx)}<section class="s" style="padding-top:22px"><h1 class="poster" style="font-size:clamp(40px,7vw,84px)">${esc(u.export.calendrier)}</h1></section>
<div class="box"><table class="of"><thead><tr><th>${esc(u.produits)}</th><th style="width:60%">${esc(u.export.campagne)}</th></tr></thead><tbody>${page.products.map((p) => {
    const on = monthsOf(p.pro.campaign.start, p.pro.campaign.end);
    return `<tr><td><a href="${esc(p.path)}">${esc(p.name)}</a></td><td><div class="cal" aria-label="${esc([...on].map((m) => u.moisLong[m]).join(', '))}">${u.mois.map((m, i) => `<span class="${on.has(i) ? 'on' : ''}" title="${esc(m)}"></span>`).join('')}</div></td></tr>`;
  }).join('')}</tbody></table></div></div><div style="height:clamp(40px,7vw,84px)"></div>`;
}

const paras = (text) => String(text ?? '').split(/\n{2,}|\r?\n/).map((s) => s.trim()).filter(Boolean).map((s) => `<p>${esc(s)}</p>`).join('');

function pageBody(page, ctx) {
  return `<div class="w">${crumbs(page, ctx)}<section class="s" style="padding-top:22px"><h1 class="poster" style="font-size:clamp(40px,7vw,84px);margin-bottom:24px">${esc(page.page.title)}</h1><div class="prose">${paras(page.page.body)}</div></section></div>`;
}

function crumbs(page, ctx) {
  const list = ctx.crumbs(page);
  if (list.length < 2) return '';
  return `<nav class="crumb" aria-label="Fil d’Ariane">${list.map((c, i) => (i < list.length - 1 ? `<a href="${esc(c.path)}">${esc(c.name)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(c.name)}</span>`)).join('')}</nav>`;
}

/** Page complète. `ctx` : `{ site, opts, homeOf(space, lang), crumbs(page) }`. */
export function renderPage(page, ctx) {
  const { lang } = page;
  const u = UI[lang];
  const canonical = `${ctx.site.url}${page.path}`;
  const alts = Object.entries(page.alternates ?? {});
  const body =
    page.type === 'home' ? homeBody(page, ctx)
      : page.type === 'product' ? productBody(page, ctx)
        : page.type === 'category' ? listBody(page, ctx, page.category.label, page.category.intro)
          : page.type === 'origin' ? listBody(page, ctx, page.origin.name, page.origin.intro)
            : page.type === 'market' ? listBody(page, ctx, page.market.name, page.market.intro)
              : page.type === 'campaigns' ? campaignsBody(page, ctx)
                : pageBody(page, ctx);
  const image = page.image || page.product?.photo || page.products?.[0]?.photo || null;
  const v = ctx.site.verification;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${esc(u.dir)}" class="${page.space === 'b2b' ? 'pro' : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${esc(canonical)}">
${alts.length > 1 ? alts.map(([l, p]) => `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${esc(`${ctx.site.url}${p}`)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${esc(`${ctx.site.url}${page.alternates.en ?? page.alternates.fr ?? page.path}`)}">` : ''}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#0b0e09">
<meta property="og:type" content="${page.type === 'product' ? 'product' : 'website'}">
<meta property="og:site_name" content="Tropicaura">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:locale" content="${esc(u.locale.replace('-', '_'))}">
${image ? `<meta property="og:image" content="${esc(image)}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
${v.google ? `<meta name="google-site-verification" content="${esc(v.google)}">` : ''}
${v.bing ? `<meta name="msvalidate.01" content="${esc(v.bing)}">` : ''}
<link rel="icon" href="/vitrine/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/vitrine/fonts/big-shoulders-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/vitrine/fonts/manrope-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
${jsonLd(page, ctx)}
</head>
<body>
${header(page, ctx)}
<main id="main">${body}</main>
${footer(page, ctx)}
</body>
</html>`;
}

/** Page introuvable (jamais indexée). */
export function renderNotFound(lang, ctx) {
  const u = UI[lang] ?? UI.fr;
  const page = { type: 'page', space: 'b2c', lang, path: '/', alternates: {}, title: `${u.introuvable[0]} | Tropicaura`, description: u.introuvable[1], page: { title: u.introuvable[0], body: u.introuvable[1] }, nav: ctx.homeNav?.(lang) ?? {} };
  return renderPage(page, ctx).replace('<meta name="robots" content="index,follow,max-image-preview:large">', '<meta name="robots" content="noindex">').replace('</section></div>', `<p style="margin-top:20px"><a class="btn" href="${esc(boutiqueLink('marche', 'b2c'))}" rel="nofollow">${esc(u.boutique)}</a></p></section></div>`);
}
