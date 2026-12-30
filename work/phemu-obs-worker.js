// Carte des sites d’observation et compteur de visites — page « Planetary Events » (Xavier Meex)
// Cloudflare Worker. Liaisons :
//   DB    : base D1 (recommandée — compteurs sans perte ; tables créées automatiquement)
//   SITES : ancien stockage KV (lu une seule fois pour reprendre les lieux déjà enregistrés ;
//           sans base D1, le service continue de fonctionner comme avant avec KV seul)
//
//   POST /add    corps JSON {lat, lon, name, cc}  → ajoute ou compte un lieu (arrondi à 0,1°)
//   POST /visit  corps JSON {m, a, lat?, lon?, me?}  → une visite du jour (m = 1 : première du mois, a = 1 : première fois) ;
//                 lat/lon (lieu de la carte) : met à jour la date de dernière visite de ce lieu
//                 le pays vient de Cloudflare (request.cf.country) ; rien d’autre n’est lu ni gardé
//   GET  /sites  → {"sites":[[lat, lon, nom, pays, nombre], ...], "total": n,
//                   "visits":{"today": n, "month": n, "all": n, "since": "AAAA-MM-JJ", "countries": n}}
//   GET  /visits?from=AAAA-MM-JJ&to=AAAA-MM-JJ → {"days":[["AAAA-MM-JJ", pays, n], ...], "since": ...}
//   GET  /comea  → bulletin Mars Aurora du COMEA (mars.comea.space, avec l'accord du COMEA)
//
// Aucune adresse IP ni aucun identifiant n'est enregistré : seulement le lieu arrondi (≈ 10 km),
// le nom de la localité, le code pays, des nombres et des dates.
// Contrôle de cohérence de /add : la position approximative de la connexion (request.cf.latitude/longitude, fournie par Cloudflare
// d'après l'adresse IP) est comparée au lieu déclaré au moment de la requête, puis oubliée ; à plus de 500 km, le lieu n'est pas enregistré
// (réponse {ok:true, saved:false}). Sans position de connexion, le lieu est enregistré comme avant.
//
// Corrections à la main (console D1 du tableau de bord Cloudflare), par exemple :
//   SELECT * FROM sites ORDER BY n DESC;
//   DELETE FROM sites WHERE k = '50.7,5.6';          -- supprimer un lieu
//   UPDATE sites SET n = 1 WHERE k = '50.6,5.6';     -- corriger un nombre

const ALLOWED_ORIGINS = ['https://planetary-events.github.io', 'https://xaviermeex.github.io', 'null']; // 'null' = page ouverte depuis un fichier local
const KEY = 'all';          // ancien stockage KV : tous les lieux dans une seule entrée
const MAX_SITES = 20000;
const MAX_KM = 500;         // distance maximale entre la position approximative de la connexion et le lieu déclaré

/* lieu déclaré trop loin de la connexion ? (rien n'est gardé : la position de connexion ne sert qu'à cette comparaison) */
function tooFar(req, lat, lon) {
  const cf = req.cf || {}, la = Number(cf.latitude), lo = Number(cf.longitude);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return false;
  const r = Math.PI / 180, dla = (lat - la) * r, dlo = (lon - lo) * r;
  const a = Math.sin(dla / 2) ** 2 + Math.cos(la * r) * Math.cos(lat * r) * Math.sin(dlo / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))) > MAX_KM;
}

function cors(req) {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(o) ? o : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
function json(req, obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(req), ...extra } });
}
const clean = (s, n) => String(s ?? '').replace(/[<>"'`\\\u0000-\u001f]/g, '').trim().slice(0, n);
const today = () => new Date().toISOString().slice(0, 10);

let READY = false;   // tables vérifiées pour cette instance du Worker
async function ready(env) {
  if (READY) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS sites (k TEXT PRIMARY KEY, lat REAL, lon REAL, name TEXT, cc TEXT, n INTEGER, first TEXT, last TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS visits (p TEXT, cc TEXT, n INTEGER, PRIMARY KEY (p, cc))'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'),
    // jours de visite par lieu (lieu arrondi à 0,1°, nombre d'appareils du jour) — depuis le 24/12/2026
    env.DB.prepare('CREATE TABLE IF NOT EXISTS site_days (k TEXT, d TEXT, n INTEGER, PRIMARY KEY (k, d))'),
  ]);
  // colonne « dernière visite » des lieux (ajoutée une fois ; ignorée si elle existe déjà)
  try { await env.DB.prepare('ALTER TABLE sites ADD COLUMN lv TEXT').run(); } catch (_) {}
  // reprise unique des lieux de l'ancien stockage KV
  const done = await env.DB.prepare("SELECT v FROM meta WHERE k = 'kv'").first();
  if (!done && env.SITES) {
    const all = (await env.SITES.get(KEY, 'json')) || {};
    const st = Object.entries(all).map(([k, s]) => env.DB.prepare(
      'INSERT OR IGNORE INTO sites (k, lat, lon, name, cc, n, first, last) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(k, s.lat, s.lon, s.name || '', s.cc || '', s.n || 1, s.first || today(), s.last || today()));
    for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50));
  }
  if (!done) await env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('kv', ?)").bind(today()).run();
  await env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('since', ?)").bind(today()).run();
  READY = true;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });

    if (req.method === 'GET' && url.pathname === '/comea') {
      try {
        const opt = { cf: { cacheTtl: 900, cacheEverything: true }, headers: { 'User-Agent': 'planetary-events.github.io' } };
        const [rp, rm] = await Promise.all([fetch('https://mars.comea.space/', opt), fetch('https://mars.comea.space/map.json', opt)]);
        if (!rp.ok) return json(req, { ok: false, error: 'source ' + rp.status }, 502);
        const html = await rp.text(), days = {};
        for (const m of html.matchAll(/<li\s+class="([^"]*)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"/g)) {
          const cl = m[1].split(/\s+/), l = ['calm', 'normal', 'active', 'high'].find(k => cl.includes(k));
          if (l) days[m[2]] = { l, p: cl.includes('previous_rotation') ? 1 : 0, c: cl.includes('cme') ? 1 : 0 };
        }
        let map = null; try { if (rm.ok) map = await rm.json(); } catch (_) {}
        return json(req, { ok: true, t: Date.now(), days, map }, 200, { 'Cache-Control': 'public, max-age=900' });
      } catch (e) { return json(req, { ok: false, error: 'fetch' }, 502); }
    }

    const post = req.method === 'POST';
    if (post && !ALLOWED_ORIGINS.includes(req.headers.get('Origin') || '')) return json(req, { ok: false, error: 'origin' }, 403);

    /* ---------- sans base D1 : fonctionnement d'origine avec KV ---------- */
    if (!env.DB) {
      if (req.method === 'GET' && url.pathname === '/sites') {
        const all = (await env.SITES.get(KEY, 'json')) || {};
        const sites = Object.values(all).map(s => [s.lat, s.lon, s.name, s.cc, s.n]);
        return json(req, { sites, total: sites.reduce((a, s) => a + s[4], 0) }, 200, { 'Cache-Control': 'public, max-age=300' });
      }
      if (post && url.pathname === '/add') {
        let b; try { b = await req.json(); } catch { return json(req, { ok: false, error: 'json' }, 400); }
        const lat = Number(b.lat), lon = Number(b.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json(req, { ok: false, error: 'coords' }, 400);
        if (tooFar(req, lat, lon)) return json(req, { ok: true, saved: false });
        const la = Math.round(lat * 10) / 10, lo = Math.round(lon * 10) / 10, k = la.toFixed(1) + ',' + lo.toFixed(1);
        const all = (await env.SITES.get(KEY, 'json')) || {};
        if (!all[k] && Object.keys(all).length >= MAX_SITES) return json(req, { ok: false, error: 'full' }, 507);
        const s = all[k] || { lat: la, lon: lo, name: clean(b.name, 60), cc: clean(b.cc, 2).toUpperCase(), n: 0, first: today() };
        s.n += 1; s.last = today(); all[k] = s;
        await env.SITES.put(KEY, JSON.stringify(all));
        return json(req, { ok: true });
      }
      if (post && url.pathname === '/visit') return json(req, { ok: false, error: 'no database' }, 503);
      if (url.pathname === '/visits') return json(req, { ok: false, error: 'no database' }, 503);
      return json(req, { ok: false, error: 'not found' }, 404);
    }

    /* ---------- avec base D1 ---------- */
    await ready(env);

    // visites par jour et par pays sur une période (au plus 800 jours) : {"days":[["AAAA-MM-JJ","BE",n], ...], "since":"AAAA-MM-JJ"}
    if (req.method === 'GET' && url.pathname === '/visits') {
      const re = /^\d{4}-\d{2}-\d{2}$/, f = url.searchParams.get('from') || '', t = url.searchParams.get('to') || '';
      if (!re.test(f) || !re.test(t) || f > t || (Date.parse(t) - Date.parse(f)) / 864e5 > 800) return json(req, { ok: false, error: 'dates' }, 400);
      const r = await env.DB.prepare('SELECT p, cc, n FROM visits WHERE p >= ? AND p <= ? ORDER BY p').bind('D' + f, 'D' + t).all();
      const since = ((await env.DB.prepare("SELECT v FROM meta WHERE k = 'since'").first()) || {}).v || today();
      const o = await env.DB.prepare('SELECT p, cc, n FROM visits WHERE p >= ? AND p <= ? ORDER BY p').bind('S' + f, 'S' + t).all();
      return json(req, { days: r.results.map(x => [x.p.slice(1), x.cc, x.n]), opens: o.results.map(x => [x.p.slice(1), x.cc, x.n]), since }, 200, { 'Cache-Control': 'public, max-age=300' });
    }

    if (req.method === 'GET' && url.pathname === '/sites') {
      // ?from=AAAA-MM-JJ&to=AAAA-MM-JJ : seulement les lieux vus pendant la période (jours de visite ; avant le 24/12/2026, date de dernière visite) + nombre de visites du lieu sur la période
      const re = /^\d{4}-\d{2}-\d{2}$/, f = url.searchParams.get('from') || '', t = url.searchParams.get('to') || '', per = re.test(f) && re.test(t) && f <= t;
      const r = per
        ? await env.DB.prepare(`SELECT s.lat, s.lon, s.name, s.cc, s.n, s.lv, s.first, COALESCE(SUM(sd.n), 0) AS pn FROM sites s LEFT JOIN site_days sd ON sd.k = s.k AND sd.d >= ? AND sd.d <= ?
            GROUP BY s.k HAVING pn > 0 OR (s.lv >= ? AND s.lv <= ? AND s.lv <= '2026-12-24')`).bind(f, t, f, t).all()
        : await env.DB.prepare('SELECT lat, lon, name, cc, n, lv, first FROM sites').all();
      // [lat, lon, nom, pays, appareils qui ont enregistré le lieu, dernière visite, visites sur la période (null sans période), première date]
      const sites = r.results.map(s => [s.lat, s.lon, s.name, s.cc, s.n, s.lv || '', per ? s.pn : null, s.first || '']);
      const d = today(), m = d.slice(0, 7);
      const sum = async p => ((await env.DB.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM visits WHERE p = ?').bind(p).first()) || {}).n || 0;
      const nc = ((await env.DB.prepare("SELECT COUNT(*) AS n FROM visits WHERE p = 'ALL' AND cc <> 'XX'").first()) || {}).n || 0;
      const since = ((await env.DB.prepare("SELECT v FROM meta WHERE k = 'since'").first()) || {}).v || d;
      return json(req, {
        sites, total: sites.reduce((a, s) => a + s[4], 0),
        visits: { today: await sum('D' + d), month: await sum('M' + m), all: await sum('ALL'), since, countries: nc },
      }, 200, { 'Cache-Control': 'public, max-age=300' });
    }

    if (post && url.pathname === '/add') {
      let b; try { b = await req.json(); } catch { return json(req, { ok: false, error: 'json' }, 400); }
      const lat = Number(b.lat), lon = Number(b.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json(req, { ok: false, error: 'coords' }, 400);
      if (tooFar(req, lat, lon)) return json(req, { ok: true, saved: false });
      const la = Math.round(lat * 10) / 10, lo = Math.round(lon * 10) / 10, k = la.toFixed(1) + ',' + lo.toFixed(1);
      const nb = ((await env.DB.prepare('SELECT COUNT(*) AS n FROM sites').first()) || {}).n || 0;
      if (nb >= MAX_SITES && !(await env.DB.prepare('SELECT 1 FROM sites WHERE k = ?').bind(k).first())) return json(req, { ok: false, error: 'full' }, 507);
      // le choix d’un lieu est aussi une visite de ce lieu : sa date de dernière visite devient aujourd’hui
      await env.DB.prepare(`INSERT INTO sites (k, lat, lon, name, cc, n, first, last, lv) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
        ON CONFLICT (k) DO UPDATE SET n = n + 1, last = excluded.last, lv = excluded.lv`)
        .bind(k, la, lo, clean(b.name, 60), clean(b.cc, 2).toUpperCase(), today(), today(), today()).run();
      await env.DB.prepare('INSERT INTO site_days (k, d, n) VALUES (?, ?, 1) ON CONFLICT (k, d) DO NOTHING').bind(k, today()).run();
      return json(req, { ok: true });
    }

    // ouvertures de la page (nouvel onglet ou réouverture de l'application, pas un rechargement) : 'S' + date, par pays ; appareils « non comptés » de l'auteur exclus
    if (post && url.pathname === '/open') {
      let b = {}; try { b = await req.json(); } catch (_) {}
      if (b.me) return json(req, { ok: true });
      const cc = clean((req.cf && req.cf.country) || 'XX', 2).toUpperCase() || 'XX';
      await env.DB.prepare('INSERT INTO visits (p, cc, n) VALUES (?, ?, 1) ON CONFLICT (p, cc) DO UPDATE SET n = n + 1').bind('S' + today(), cc).run();
      return json(req, { ok: true });
    }

    if (post && url.pathname === '/visit') {
      let b = {}; try { b = await req.json(); } catch (_) {}
      const cc = clean((req.cf && req.cf.country) || 'XX', 2).toUpperCase() || 'XX', d = today();
      const up = p => env.DB.prepare('INSERT INTO visits (p, cc, n) VALUES (?, ?, 1) ON CONFLICT (p, cc) DO UPDATE SET n = n + 1').bind(p, cc);
      // me = 1 : appareil de l’auteur non compté → seule la date de dernière visite du lieu est mise à jour
      const st = b.me ? [] : [up('D' + d)];
      if (b.m && !b.me) st.push(up('M' + d.slice(0, 7)));
      if (b.a && !b.me) st.push(up('ALL'));
      // comptage interne par adresse (ancienne / nouvelle), lisible seulement dans la base D1, jamais renvoyé par l'API : 'HO' + date = xaviermeex.github.io, 'HN' + date = planetary-events.github.io
      { const o = req.headers.get('Origin') || ''; if (!b.me && o) st.push(up((o.includes('xaviermeex.github.io') ? 'HO' : o.includes('planetary-events.github.io') ? 'HN' : 'HX') + d)); }
      // date de dernière visite et jour de visite du lieu de la carte (lieu arrondi à 0,1°, déjà enregistré) ; les appareils de l'auteur comptent aussi ici
      const lat = Number(b.lat), lon = Number(b.lon);
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        const k = (Math.round(lat * 10) / 10).toFixed(1) + ',' + (Math.round(lon * 10) / 10).toFixed(1);
        st.push(env.DB.prepare('UPDATE sites SET lv = ? WHERE k = ?').bind(d, k));
        st.push(env.DB.prepare('INSERT INTO site_days (k, d, n) SELECT ?, ?, 1 WHERE EXISTS (SELECT 1 FROM sites WHERE k = ?) ON CONFLICT (k, d) DO UPDATE SET n = n + 1').bind(k, d, k));
      }
      if (!st.length) return json(req, { ok: true });
      await env.DB.batch(st);
      return json(req, { ok: true });
    }

    return json(req, { ok: false, error: 'not found' }, 404);
  },
};
