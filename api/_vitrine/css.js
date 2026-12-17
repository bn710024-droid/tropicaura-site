/**
 * Style de la vitrine, écrit dans la page (aucun fichier CSS à attendre) : léger, rapide sur un
 * téléphone d'entrée de gamme. Même univers que l'application : nuit verte, vert feuille, or pour
 * l'espace pro ; Big Shoulders pour les titres affiches, Fraunces pour les titres, Manrope pour le texte.
 */
const FONTS = `
@font-face{font-family:BS;font-weight:900;font-display:swap;src:url(/vitrine/fonts/big-shoulders-latin-900-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122}
@font-face{font-family:BS;font-weight:900;font-display:swap;src:url(/vitrine/fonts/big-shoulders-latin-ext-900-normal.woff2) format('woff2');unicode-range:U+0100-024F,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0}
@font-face{font-family:FR;font-weight:600;font-display:swap;src:url(/vitrine/fonts/fraunces-latin-600-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122}
@font-face{font-family:FR;font-weight:600;font-display:swap;src:url(/vitrine/fonts/fraunces-latin-ext-600-normal.woff2) format('woff2');unicode-range:U+0100-024F,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0}
@font-face{font-family:MR;font-weight:500;font-display:swap;src:url(/vitrine/fonts/manrope-latin-500-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122}
@font-face{font-family:MR;font-weight:500;font-display:swap;src:url(/vitrine/fonts/manrope-latin-ext-500-normal.woff2) format('woff2');unicode-range:U+0100-024F,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0}
@font-face{font-family:MR;font-weight:700 800;font-display:swap;src:url(/vitrine/fonts/manrope-latin-700-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122}
@font-face{font-family:MR;font-weight:700 800;font-display:swap;src:url(/vitrine/fonts/manrope-latin-ext-700-normal.woff2) format('woff2');unicode-range:U+0100-024F,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0}`;

export const CSS = `${FONTS}
:root{--bg:#0b0e09;--bg2:#11160d;--card:#161c12;--line:rgba(244,242,230,.1);--line2:rgba(244,242,230,.18);--fg:#f4f2e6;--dim:#c4c7b5;--faint:#8f9483;--acc:#a8d54f;--acc2:#c3ec6c;--on:#0b0e09;--r:22px;--pad:clamp(18px,5vw,56px);--max:1240px}
.pro{--acc:#e2b957;--acc2:#f2cf78}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;scroll-behavior:smooth}
body{background:var(--bg);color:var(--fg);font:500 16px/1.6 MR,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
[dir=rtl] body,[dir=rtl] .t{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,system-ui,sans-serif}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%;height:auto}
:focus-visible{outline:3px solid var(--acc);outline-offset:3px;border-radius:8px}
.w{max-width:var(--max);margin:0 auto;padding:0 var(--pad)}
.skip{position:absolute;top:-80px;inset-inline-start:8px;background:var(--acc);color:var(--on);padding:10px 16px;border-radius:12px;z-index:9}.skip:focus{top:8px}
/* En-tête */
.hd{position:sticky;top:0;z-index:5;background:rgba(11,14,9,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.hd .w{display:flex;align-items:center;gap:10px;height:64px}
@media(max-width:430px){.logo{font-size:19px;letter-spacing:.04em}.sp{font-size:12.5px}.sp a{padding:6px 9px}.lg summary{padding:8px 6px}}
.logo{font:900 23px/1 BS,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.sp{display:flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:99px;font-size:13px;font-weight:700}
.sp a{padding:6px 12px;border-radius:99px;color:var(--dim)}.sp a[aria-current]{background:var(--acc);color:var(--on)}
.hd .grow{flex:1}
.lg{position:relative}.lg summary{white-space:nowrap;list-style:none;cursor:pointer;font-size:13px;font-weight:700;color:var(--dim);padding:8px 10px;border-radius:10px}.lg summary::-webkit-details-marker{display:none}
.lg div{position:absolute;inset-inline-end:0;top:40px;background:var(--card);border:1px solid var(--line2);border-radius:14px;padding:6px;min-width:150px;box-shadow:0 18px 40px rgba(0,0,0,.5)}
.lg div a{display:block;padding:9px 12px;border-radius:9px;font-size:14px}.lg div a:hover{background:var(--line)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:0 22px;white-space:nowrap;border-radius:99px;background:var(--acc);color:var(--on);font-weight:800;font-size:15px;transition:transform .2s cubic-bezier(.16,1,.3,1),background .2s}
.btn:hover{background:var(--acc2)}.btn:active{transform:scale(.97)}
.btn.g{background:transparent;color:var(--fg);box-shadow:inset 0 0 0 1px var(--line2)}.btn.g:hover{background:var(--line)}
.btn.sm{min-height:40px;padding:0 16px;font-size:14px}
.hd .btn{display:none}
@media(min-width:720px){.hd .btn{display:inline-flex}}
/* Titres */
.k{font-size:12.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--acc)}
.poster{font:900 clamp(46px,10.5vw,112px)/.9 BS,Impact,sans-serif;text-transform:uppercase;letter-spacing:-.005em}
.poster em{font-style:normal;color:var(--acc)}
h2.h{font:600 clamp(26px,4vw,38px)/1.15 FR,Georgia,serif;letter-spacing:-.01em}
[dir=rtl] .poster,[dir=rtl] h2.h,[dir=rtl] h1.ph{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,sans-serif;font-weight:800;letter-spacing:0;line-height:1.25}
.lead{font-size:clamp(16.5px,2vw,19px);color:var(--dim);max-width:60ch}
/* Accueil */
.hero{position:relative;overflow:hidden;padding:clamp(54px,10vw,120px) 0 clamp(40px,7vw,80px);background:radial-gradient(80% 70% at 85% 10%,rgba(168,213,79,.16),transparent 60%),radial-gradient(60% 60% at 0% 100%,rgba(226,185,87,.08),transparent 60%)}
.pro .hero{background:radial-gradient(80% 70% at 85% 10%,rgba(226,185,87,.18),transparent 60%)}
.hero .poster{margin:16px 0 22px}
.hero .w{position:relative}
.hv{display:none}
@media(min-width:960px){.hero .copy{max-width:56%}.hv{display:block;position:absolute;inset-inline-end:var(--pad);top:-20px;width:min(40%,500px);aspect-ratio:1;pointer-events:none}
.hv::before{content:"";position:absolute;inset:8%;border-radius:50%;background:radial-gradient(closest-side,rgba(168,213,79,.22),transparent)}
.pro .hv::before{background:radial-gradient(closest-side,rgba(226,185,87,.24),transparent)}
.hv img{position:absolute;object-fit:contain;filter:drop-shadow(0 30px 36px rgba(0,0,0,.55));animation:fl 9s ease-in-out infinite}
.hv img:nth-child(1){width:64%;top:14%;inset-inline-end:2%}
.hv img:nth-child(2){width:46%;bottom:2%;inset-inline-start:0;animation-delay:-3s}
.hv img:nth-child(3){width:38%;top:0;inset-inline-start:10%;animation-delay:-6s}
@keyframes fl{50%{transform:translateY(-10px)}}}
.hero .cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.trust{display:grid;gap:12px;margin-top:clamp(36px,6vw,64px)}
@media(min-width:720px){.trust{grid-template-columns:repeat(3,1fr)}}
.trust div{padding:18px 20px;border:1px solid var(--line);border-radius:18px;background:rgba(255,255,255,.02)}
.trust b{display:block;font-size:15.5px;margin-bottom:3px}.trust span{font-size:14px;color:var(--faint)}
section.s{padding:clamp(40px,7vw,84px) 0}
.sh{display:flex;align-items:end;justify-content:space-between;gap:16px;margin-bottom:22px}
/* Rayons */
.ry{display:flex;gap:14px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.ry::-webkit-scrollbar{display:none}
.ry a{flex:0 0 auto;display:grid;justify-items:center;gap:10px;width:104px;text-align:center;font-weight:700;font-size:14px}
.ry i{width:88px;height:88px;border-radius:50%;background:var(--card);border:1px solid var(--line2);display:grid;place-items:center;overflow:hidden;transition:border-color .2s,transform .3s cubic-bezier(.16,1,.3,1)}
.ry a:hover i{border-color:var(--acc);transform:translateY(-3px)}
.ry img{width:78%;height:78%;object-fit:contain}
/* Cartes produits */
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(min-width:720px){.grid{grid-template-columns:repeat(3,1fr);gap:18px}}
@media(min-width:1080px){.grid{grid-template-columns:repeat(4,1fr)}}
.card{position:relative;display:flex;flex-direction:column;border-radius:var(--r);background:var(--card);border:1px solid var(--line);overflow:hidden;transition:transform .35s cubic-bezier(.16,1,.3,1),border-color .2s}
.card:hover{transform:translateY(-4px);border-color:var(--line2)}
.card .ph{aspect-ratio:1;display:grid;place-items:center;background:radial-gradient(70% 70% at 50% 40%,var(--tint,rgba(168,213,79,.16)),transparent 72%)}
.card .ph img{width:76%;height:76%;object-fit:contain;filter:drop-shadow(0 14px 18px rgba(0,0,0,.45))}
.card .tx{padding:12px 14px 16px}
.card h3{font:600 17px/1.25 FR,Georgia,serif}
.card .o{font-size:13px;color:var(--faint);margin-top:2px}
.card .pr{margin-top:8px;font-weight:800;font-size:15px}
.card .pr small{font-weight:600;color:var(--faint);font-size:12px}
/* Fiche produit */
.crumb{display:flex;flex-wrap:wrap;gap:6px;font-size:13px;color:var(--faint);padding-top:18px}.crumb a:hover{color:var(--fg)}
.pp{display:grid;gap:clamp(24px,4vw,56px);padding:18px 0 clamp(36px,6vw,72px)}
@media(min-width:920px){.pp{grid-template-columns:1.05fr 1fr;align-items:start}}
.pp>*,.grid>*{min-width:0}
.box{overflow-x:auto}
.pv{position:relative;aspect-ratio:1;border-radius:32px;display:grid;place-items:center;background:radial-gradient(70% 65% at 50% 45%,var(--tint,rgba(168,213,79,.22)),transparent 70%),var(--bg2);border:1px solid var(--line);overflow:hidden}
.pv img{width:78%;height:78%;object-fit:contain;filter:drop-shadow(0 26px 30px rgba(0,0,0,.5))}
@media(min-width:920px){.pv{position:sticky;top:88px}}
h1.ph{font:900 clamp(44px,8vw,86px)/.92 BS,Impact,sans-serif;text-transform:uppercase;margin:10px 0 12px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 20px}
.chip{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:99px;border:1px solid var(--line2);font-size:13.5px;font-weight:700;color:var(--dim)}
.chip.a{background:var(--acc);border-color:transparent;color:var(--on)}
.desc{font-size:17px;color:var(--dim);max-width:62ch;white-space:pre-line}
.fmt{display:grid;gap:10px;margin:26px 0}
.fmt div{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 18px;padding:16px 18px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.fmt b{font-size:16px}.fmt b small{font-weight:600;color:var(--faint);font-size:13px;margin-inline-start:6px}
.fmt dl{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:14px}.fmt dt{color:var(--faint)}.fmt dd{font-weight:800;font-size:15.5px}
.mo{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;margin-top:10px}
.mo span{height:30px;border-radius:7px;background:rgba(255,255,255,.06);display:grid;place-items:center;font-size:10.5px;font-weight:700;color:var(--faint)}
.mo span.on{background:var(--acc);color:var(--on)}
.box{margin-top:26px;padding:20px;border-radius:20px;border:1px solid var(--line);background:rgba(255,255,255,.02)}
.box h2{font:600 19px/1.3 FR,Georgia,serif;margin-bottom:10px}
.spec{display:grid;gap:0}
.spec div{display:grid;grid-template-columns:minmax(0,40%) minmax(0,1fr);gap:14px;padding:12px 0;border-top:1px solid var(--line);font-size:15px}
.spec div:first-child{border-top:0}.spec dt{color:var(--faint)}.spec dd{font-weight:700}
table.of{width:100%;border-collapse:collapse;font-size:14.5px}
table.of th{text-align:start;color:var(--faint);font-weight:700;padding:10px 8px;border-bottom:1px solid var(--line2)}
table.of td{padding:12px 8px;border-bottom:1px solid var(--line);font-weight:700}
.note{font-size:14px;color:var(--faint);margin-top:12px}
.cal{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin-top:8px}.cal span{height:12px;border-radius:4px;background:rgba(255,255,255,.07)}.cal span.on{background:var(--acc)}
.sticky{position:sticky;bottom:0;z-index:4;padding:12px var(--pad) calc(12px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(11,14,9,0),var(--bg) 35%);display:flex;gap:10px}
.sticky .btn{flex:1 1 0;min-width:0;padding:0 14px;font-size:14.5px}
@media(min-width:920px){.sticky{position:static;background:none;padding:0;margin-top:26px}.sticky .btn{flex:0 1 auto}}
/* Texte long */
.prose{max-width:72ch;font-size:17px;color:var(--dim)}.prose p{margin:0 0 1.1em}
/* Bandeau autre espace */
.alt{display:grid;gap:14px;padding:clamp(24px,4vw,40px);border-radius:28px;border:1px solid var(--line2);background:linear-gradient(135deg,rgba(226,185,87,.12),rgba(168,213,79,.06))}
@media(min-width:720px){.alt{grid-template-columns:1fr auto;align-items:center}}
.alt h2{font:600 24px/1.25 FR,Georgia,serif}.alt p{color:var(--dim);margin-top:4px}
/* Pied */
.ft{border-top:1px solid var(--line);padding:44px 0 calc(54px + env(safe-area-inset-bottom));color:var(--faint);font-size:14px}
.ft .w{display:grid;gap:26px}
@media(min-width:720px){.ft .w{grid-template-columns:1.4fr 1fr 1fr 1fr}}
.ft h3{color:var(--fg);font-size:13px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:10px}
.ft a{display:block;padding:4px 0}.ft a:hover{color:var(--fg)}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}.hv img{animation:none!important}}
`;
