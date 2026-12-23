/* Accueil du manoir de la Roche-Huon : l'entrée par le porche, le mur de pierres, le calcul du don. */
{
'use strict';
const $ = s => document.querySelector(s), borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doux = x => x * x * (3 - 2 * x), passe = (x, a, b) => doux(borne((x - a) / (b - a)));
const calme = matchMedia('(prefers-reduced-motion:reduce)'), assez = matchMedia('(min-height:572px)'), large = matchMedia('(max-aspect-ratio:1/1)');

/* ── 1. L'entrée ──
   Toutes les coordonnées sont celles de la photographie d'origine, 3456 × 4608 pixels. */
const entree = $('#haut'), ecran = $('#ecran'), photo = $('#e-photo'), cour = $('#e-cour'), lavis = cour.firstElementChild,
  titre = $('#e-titre'), actes = titre.querySelector('.acts'), fin = $('#e-fin'), point = $('#e-point'), avance = $('#e-avance'), credit = $('.e-credit'),
  pas = [...document.querySelectorAll('.e-pas')].map(e => ({ e, t: e.dataset.t.split(',').map(Number), p: e.dataset.p.split(',').map(Number) }));
const ARCHE = [[1406,2470],[1406,2260],[1409,2221],[1421,2187],[1439,2156],[1469,2128],[1495,2115],[1521,2110],[1551,2119],[1577,2137],[1598,2156],[1618,2187],[1631,2217],[1635,2247],[1635,2466]];
const SEUIL = [1526, 2325], LARGE = 205, HAUT = 262;
let L = 0, H = 0, cadre, debut, bout, attente = 0;

function mesurer() {
  L = ecran.clientWidth; H = ecran.clientHeight;
  const portrait = large.matches;                            // même règle que <source media="(max-aspect-ratio:1/1)">
  cadre = portrait ? { x: 0, y: 0, l: 3456, h: 4608 } : { x: 0, y: 880, l: 3456, h: 1944 };
  debut = Math.max(L / cadre.l, H / cadre.h);                // couvre l'écran
  bout = Math.max(L / LARGE, H / HAUT) * 1.12;               // l'arche dépasse l'écran
  const l = cadre.l * debut, h = cadre.h * debut;
  cadre.ox = borne(L * (portrait ? .5 : .44) - (SEUIL[0] - cadre.x) * debut, L - l, 0);
  cadre.oy = borne(H * (portrait ? .62 : .77) - (SEUIL[1] - cadre.y) * debut, H - h, 0);
  photo.style.width = l + 'px'; photo.style.height = h + 'px';
  dessiner();
}
function dessiner() {
  attente = 0;
  const course = entree.offsetHeight - H;
  const av = borne((scrollY - entree.offsetTop + (parseFloat(getComputedStyle(ecran).top) || 0)) / course);
  const z = borne((av - .03) / .77), s = debut * Math.pow(bout / debut, z * z * .35 + z * .65);
  // le seuil glisse de sa place vers le centre
  const g = passe(z, .05, .8), x0 = cadre.ox + (SEUIL[0] - cadre.x) * debut, y0 = cadre.oy + (SEUIL[1] - cadre.y) * debut;
  const cx = x0 + (L / 2 - x0) * g, cy = y0 + (H / 2 - y0) * g;
  const X = x => cx + (x - SEUIL[0]) * s, Y = y => cy + (y - SEUIL[1]) * s;
  photo.style.transform = `translate3d(${X(cadre.x)}px,${Y(cadre.y)}px,0) scale(${s / debut})`;
  // le lavis paraît dans l'arche
  const o = passe(z, .3, .62), dedans = z > .985;
  cour.style.opacity = o; cour.style.visibility = o ? 'visible' : 'hidden';
  if (o) {
    cour.style.clipPath = dedans ? 'none' : `polygon(${ARCHE.map(([x, y]) => X(x).toFixed(1) + 'px ' + Y(y).toFixed(1) + 'px').join()})`;
    // il couvre exactement la part visible de l'arche, puis tout l'écran
    const g0 = Math.max(0, X(1406)), d0 = Math.min(L, X(1635)), h0 = Math.max(0, Y(2110)), b0 = Math.min(H, Y(2470));
    const k = Math.min(1, Math.max((d0 - g0) / L, (b0 - h0) / H)) * (1.1 - .1 * passe(av, .74, 1));
    lavis.style.transform = `translate(${(g0 + d0 - L) / 2}px,${(h0 + b0 - H) / 2}px) scale(${k})`;
  }
  photo.style.visibility = dedans ? 'hidden' : 'visible';
  // les textes
  const t = 1 - passe(av, .02, .1); titre.style.opacity = t; titre.style.transform = `translateY(${(t - 1) * 40}px)`; actes.inert = t < .5; titre.style.pointerEvents = t < .5 ? 'none' : '';
  const v = 1 - passe(av, .55, .7); avance.style.opacity = t; credit.style.opacity = v; credit.style.visibility = v ? 'visible' : 'hidden';
  let vu = null;
  for (const q of pas) { const a = passe(av, q.t[0] - .03, q.t[0]) * (1 - passe(av, q.t[1], q.t[1] + .03)); q.e.style.opacity = a; if (a > 0) vu = [q, a]; }
  if (vu) { point.style.transform = `translate(${X(vu[0].p[0])}px,${Y(vu[0].p[1])}px)`; point.style.opacity = vu[1]; } else point.style.opacity = 0;
  const f = passe(av, .84, .93); fin.style.opacity = f; fin.style.visibility = f ? 'visible' : 'hidden'; fin.style.transform = `translateY(${(1 - f) * 30}px)`;
}
const demander = () => { if (!attente) attente = requestAnimationFrame(dessiner) };
// l'entrée animée demande une fenêtre assez haute : couché, un téléphone reçoit l'image fixe
const racine = document.documentElement, anime = () => racine.classList.contains('anime');
function regler() {
  racine.classList.toggle('anime', assez.matches && !calme.matches);
  if (anime()) return mesurer();
  for (const e of [photo, cour, lavis, titre, avance, credit, point, fin, ...pas.map(p => p.e)]) e.removeAttribute('style');
  actes.inert = false;
}
addEventListener('scroll', () => { if (anime()) demander() }, { passive: true });
new ResizeObserver(() => { if (anime()) mesurer() }).observe(ecran);
for (const r of [assez, calme]) r.addEventListener('change', regler);
regler();

/* ── 2. Le mur : 550 pierres de 100 € ── */
const mur = $('#mur'), svg = $('#mur-svg'), don = +mur.dataset.don, objectif = +mur.dataset.objectif, TOTAL = Math.round(objectif / 100), POSEES = Math.floor(don / 100);
const NS = 'http://www.w3.org/2000/svg', noeud = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e };
// façade relevée sur la photographie : murs, ouvertures, toits
const SOL = 440, MURS = [[0, 223, 925, SOL], [925, 140, 1068, SOL], [1068, 215, 1255, SOL], [1255, 35, 1600, SOL]];
const pignon = (x, y) => x < 1255 || y > 37 + Math.abs(x - 1445) * (x < 1445 ? .92 : .87);
const VIDES = [[650, 277, 755, SOL, 52], [802, 330, 862, SOL, 30], [1130, 250, 1172, SOL, 0], [1418, 305, 1490, 385, 0], [443, 330, 467, 355, 0], [1007, 226, 1026, 246, 0], [1010, 305, 1022, 327, 0], [1206, 295, 1218, 342, 0]];
const vide = (x, y, m = 0) => VIDES.some(([a, b, c, d, r]) => { if (x < a - m || x > c + m || y < b - m || y > d) return false; if (!r || y > b + r) return true; return Math.hypot(x - (a + c) / 2, y - b - r) < r + m });
function appareiller(moyenne, g) {
  const hasard = () => (g = (g * 16807) % 2147483647) / 2147483647, P = [];
  for (const [a, b, c, d] of MURS) for (let y = d, r = 0; y > b + 8; r++) {
    const h = Math.min(y - b, 14 + 5 * hasard()); let x = a;
    while (x < c - 1) { let l = moyenne * (.6 + .85 * hasard()); if (c - x - l < moyenne * .5) l = c - x;
      const mx = x + l / 2, my = y - h / 2; if (pignon(mx, y - h) && pignon(x + 2, y - h * .6) && pignon(x + l - 2, y - h * .6) && [.08, .29, .5, .71, .92].filter(k => !vide(x + l * k, my)).length > 1) P.push([x, y - h, l, h, hasard()]);
      x += l }
    y -= h }
  return P.sort((p, q) => (q[1] + q[3]) - (p[1] + p[3]) || p[0] - q[0]) }
let pierres = [];
// on cherche l'appareil qui compte exactement le bon nombre de pierres
cherche: for (let g = 7; g < 60; g++) for (let m = 30; m < 48; m += .25) { const P = appareiller(m, g); if (P.length === TOTAL) { pierres = P; break cherche } if (P.length > TOTAL) pierres = P.slice(0, TOTAL) }
const TEINTES = ['#b8aa97', '#a79a8b', '#c6b8a3', '#9b8f84', '#b59f7e', '#ab9a92'];
const defs = noeud('defs', {}), masque = noeud('mask', { id: 'baies' }, defs);
noeud('rect', { width: 1600, height: 480, fill: '#fff' }, masque);
const arche = ([a, b, c, d, r]) => r ? `M${a} ${d}V${b + r}A${r} ${r} 0 0 1 ${c} ${b + r}V${d}Z` : `M${a} ${b}H${c}V${d}H${a}Z`;
noeud('path', { d: VIDES.map(arche).join(''), fill: '#000' }, masque);
for (const d of ['M1251 96V-8H1300V96Z', 'M0 223V33H1190L1255 223Z', 'M1068 222 1190 95 1445 33 1255 212Z', 'M1445 33 1600 52V170Z', 'M893 147 975 18 1070 140Z']) noeud('path', { class: 'm-toit', d });
noeud('path', { class: 'm-fond', d: 'M0 223H925V140H1068V215L1255 211 1445 36 1600 170V440H0Z', mask: 'url(#baies)' });
noeud('path', { class: 'm-sol', d: `M0 ${SOL}H1600` });
const gp = noeud('g', { mask: 'url(#baies)' });
const rects = pierres.map(([x, y, l, h, t]) => noeud('rect', { x: (x + .8).toFixed(1), y: (y + .8).toFixed(1), width: (l - 1.6).toFixed(1), height: (h - 1.6).toFixed(1), rx: 1.5, style: `--t:${TEINTES[Math.floor(t * 6)]}` }, gp));
noeud('path', { class: 'm-arc', d: 'M612 345V331C612 278 655 251 703 238 751 251 793 280 793 331V345M776 367V353C778 322 806 309 832 300 860 309 888 324 890 353V367M786 291H889L838 232ZM606 226H900M612 234H894M925 220H1068' });
let offertes = 0, montre = false;
function peindre() { rects.forEach((r, i) => { const e = i < POSEES ? 'posee' : i < POSEES + offertes ? 'votre' : ''; if (r.getAttribute('class') !== e) { r.style.animationDelay = (!montre ? i * 9 : e === 'votre' ? Math.min(i - POSEES, 40) * 14 : 0) + 'ms'; r.setAttribute('class', e) } }) }
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { peindre(); setTimeout(() => montre = true, 900); o.disconnect() } }, { threshold: .35 }).observe(mur);
if (calme.matches) { peindre(); montre = true }
addEventListener('beforeprint', () => { montre = true; peindre() });

/* ── 3. Le calcul du don ── */
const m = $('#montant'), c = $('#cout'), mv = $('#mur-v'), eur = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }) + '\u00a0€';
$('#mur-n').textContent = `${POSEES} pierres posées sur ${TOTAL}`;
const phrase = v => { const n = v / 100, e = Math.floor(n), max = TOTAL - POSEES; if (!(v > 0)) return 'Une pierre vaut 100\u00a0€ de l’objectif.'; if (e >= max) return `${eur(v)} suffiraient à finir le mur.`; if (e < 1) return `Une pierre vaut 100\u00a0€. ${eur(v)} en ${v < 2 ? 'pose' : 'posent'} un morceau.`; return `${eur(v)} en posent ${e === 1 ? 'une' : e} de plus, en bleu.` };
const calc = () => { const v = parseFloat(m.value); c.textContent = v > 0 ? eur(Math.round(v * 34) / 100) + ' après réduction d’impôt' : 'Indiquez un montant'; offertes = v > 0 ? Math.min(TOTAL - POSEES, Math.max(1, Math.floor(v / 100))) : 0; mv.textContent = phrase(v); if (montre) peindre() };
m.addEventListener('input', calc);
document.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { m.value = b.dataset.m; calc() }));
calc();
addEventListener('pageshow', calc);                          // au retour arrière, le navigateur remet l'ancien montant
}
