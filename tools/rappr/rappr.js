#!/usr/bin/env node
/* Rapprochements 2016–2035 (Astronomy Engine : VSOP87 et ELP/MPP02 abrégé, précision ≈ 1′ ; positions apparentes de la date) :
   – planète–planète (Jupiter, Mars, Saturne) : séparation géocentrique minimale < 1° ;
   – Lune–planète : séparation géocentrique minimale < 3° ; la page calcule la séparation vue du lieu (parallaxe lunaire jusqu'à 1°)
     et l'occultation, à partir de la position et du mouvement de la Lune et de la planète à l'instant du minimum ;
   – planète–étoile brillante (mag ≤ 2, près de l'écliptique) : séparation < 30′.
   Sortie : work/rappr.json (temps en minutes depuis 1970, angles en degrés). Usage : node rappr.js [--check] */
const A = require('astronomy-engine');
const fs = require('fs'), path = require('path');
const T0 = Date.UTC(2016, 0, 1), T1 = Date.UTC(2036, 0, 1), H = 3600000, RD = Math.PI / 180;
const PL = { J: A.Body.Jupiter, M: A.Body.Mars, S: A.Body.Saturn };
/* étoiles de magnitude ≤ 2 à moins de ~7° de l'écliptique (J2000 : AD en heures, Déc. en degrés, distance en années-lumière) */
const STARS = [['Aldebaran', 4.598677, 16.509301, 0.86, 65], ['Regulus', 10.139532, 11.967207, 1.36, 79], ['Spica', 13.419883, -11.161322, 0.97, 250],
  ['Antares', 16.490128, -26.432003, 1.06, 550], ['Pollux', 7.755264, 28.026199, 1.14, 34], ['Elnath', 5.438198, 28.607450, 1.65, 134]];
const SB = [A.Body.Star1, A.Body.Star2, A.Body.Star3, A.Body.Star4, A.Body.Star5, A.Body.Star6];
STARS.forEach((s, i) => A.DefineStar(SB[i], s[1], s[2], s[4]));
const eq = (b, ts) => { const t = A.MakeTime(new Date(ts)), v = A.RotateVector(A.Rotation_EQJ_EQD(t), A.GeoVector(b, t, true)), e = A.EquatorFromVector(v); return { ra: e.ra * 15, dec: e.dec, dist: e.dist }; };
const sep = (a, b) => { const c = Math.sin(a.dec * RD) * Math.sin(b.dec * RD) + Math.cos(a.dec * RD) * Math.cos(b.dec * RD) * Math.cos((a.ra - b.ra) * RD); return Math.acos(Math.max(-1, Math.min(1, c))) / RD; };
/* minimum de séparation : échantillonnage puis section dorée (à la seconde près) */
function minima(fa, fb, step, lim) {
  const out = []; let p2 = null, p1 = null;
  for (let t = T0; t <= T1; t += step) {
    const d = sep(fa(t), fb(t));
    if (p1 && p2 && p1.d < p2.d && p1.d <= d && p1.d < lim + 0.5) {
      let a = p1.t - step, b = p1.t + step; const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), e = a + g * (b - a), fc = sep(fa(c), fb(c)), fe = sep(fa(e), fb(e));
      while (b - a > 1000) { if (fc < fe) { b = e; e = c; fe = fc; c = b - g * (b - a); fc = sep(fa(c), fb(c)); } else { a = c; c = e; fc = fe; e = a + g * (b - a); fe = sep(fa(e), fb(e)); } }
      const tm = (a + b) / 2, s = sep(fa(tm), fb(tm)); if (s < lim) out.push({ t: tm, s });
    }
    p2 = p1; p1 = { t, d };
  }
  return out;
}
const r3 = v => Math.round(v * 1e4) / 1e4, mn = t => Math.round(t / 60000);
const pp = [], pm = [], ps = [];
const K = Object.keys(PL);
for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) {
  for (const m of minima(t => eq(PL[K[i]], t), t => eq(PL[K[j]], t), 6 * H, 1)) {
    const a = eq(PL[K[i]], m.t); pp.push([mn(m.t), K[i], K[j], r3(m.s), r3(a.ra), r3(a.dec)]); }
}
for (const k of K) {
  for (const m of minima(t => eq(A.Body.Moon, t), t => eq(PL[k], t), H, 3)) {
    const a = eq(A.Body.Moon, m.t), a2 = eq(A.Body.Moon, m.t + H), p = eq(PL[k], m.t), p2 = eq(PL[k], m.t + H), w = (x, y) => { let d = y - x; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
    /* Lune : AD, Déc., distance (km), mouvement par heure ; planète : AD, Déc., mouvement par heure */
    pm.push([mn(m.t), k, r3(a.ra), r3(a.dec), Math.round(a.dist * A.KM_PER_AU), r3(w(a.ra, a2.ra)), r3(a2.dec - a.dec), r3(p.ra), r3(p.dec), r3(w(p.ra, p2.ra)), r3(p2.dec - p.dec), r3(m.s)]);
  }
  STARS.forEach((s, i) => { for (const m of minima(t => eq(PL[k], t), t => eq(SB[i], t), 12 * H, 0.5)) { const a = eq(PL[k], m.t); ps.push([mn(m.t), k, s[0], r3(m.s), r3(a.ra), r3(a.dec), s[3]]); } });
}
const O = { src: 'Astronomy Engine 2 (VSOP87, ELP/MPP02)', pp: pp.sort((a, b) => a[0] - b[0]), pm: pm.sort((a, b) => a[0] - b[0]), ps: ps.sort((a, b) => a[0] - b[0]) };
const F = path.join(__dirname, '..', '..', 'work', 'rappr.json'); fs.writeFileSync(F, JSON.stringify(O));
console.log(`planète–planète ${pp.length}, Lune–planète ${pm.length}, planète–étoile ${ps.length} → ${F} (${fs.statSync(F).size} o)`);
if (process.argv.includes('--check')) {
  const iso = m => new Date(m * 60000).toISOString().slice(0, 16);
  console.log('Jupiter–Saturne :', pp.filter(r => r[1] === 'J' && r[2] === 'S').map(r => iso(r[0]) + ' ' + (r[3] * 60).toFixed(1) + '′').join(' ; '));
  console.log('Jupiter–Mars :', pp.filter(r => r[1] === 'J' && r[2] === 'M').map(r => iso(r[0]) + ' ' + (r[3] * 60).toFixed(1) + '′').join(' ; '));
  console.log('Mars–Saturne :', pp.filter(r => r[1] === 'M' && r[2] === 'S').map(r => iso(r[0]) + ' ' + (r[3] * 60).toFixed(1) + '′').join(' ; '));
  console.log('étoiles :', ps.map(r => iso(r[0]) + ' ' + r[1] + '-' + r[2] + ' ' + (r[3] * 60).toFixed(1) + '′').join(' ; '));
  console.log('Lune–Mars 2025 (géoc. < 1°) :', pm.filter(r => r[1] === 'M' && r[11] < 1 && r[0] > 29e6 && r[0] < 29.5e6).map(r => iso(r[0]) + ' ' + (r[11] * 60).toFixed(0) + '′').join(' ; '));
}
