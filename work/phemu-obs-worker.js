// Carte des observateurs — page « Phénomènes mutuels de Jupiter 2026-2027 » (Xavier Meex)
// Cloudflare Worker + stockage KV (liaison nommée SITES).
//
//   POST /add    corps JSON {lat, lon, name, cc}  → ajoute ou compte un lieu (arrondi à 0,1°)
//   GET  /sites  → {"sites":[[lat, lon, nom, pays, nombre], ...], "total": n}
//   GET  /comea  → bulletin Mars Aurora du COMEA (mars.comea.space, avec l'accord du COMEA) :
//                  {"days":{"2026-12-10":{"l":"high","p":0,"c":0}, ...}, "map": contenu de map.json}  l = calm|normal|active|high,
//                  p = 1 si prévision issue de la rotation solaire précédente, c = 1 si arrivée possible d'une CME
//
// Aucune adresse IP ni aucun identifiant n'est enregistré : seulement le lieu arrondi
// (≈ 10 km), le nom de la localité, le code pays, le nombre de visiteurs et la date du dernier ajout.

const ALLOWED_ORIGINS = ['https://planetary-events.github.io', 'https://xaviermeex.github.io', 'null']; // 'null' = page ouverte depuis un fichier local
const KEY = 'all';          // tous les lieux sont rangés dans une seule entrée KV
const MAX_SITES = 20000;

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

    if (req.method === 'GET' && url.pathname === '/sites') {
      const all = (await env.SITES.get(KEY, 'json')) || {};
      const sites = Object.values(all).map(s => [s.lat, s.lon, s.name, s.cc, s.n]);
      const total = sites.reduce((a, s) => a + s[4], 0);
      return json(req, { sites, total }, 200, { 'Cache-Control': 'public, max-age=300' });
    }

    if (req.method === 'POST' && url.pathname === '/add') {
      const o = req.headers.get('Origin') || '';
      if (!ALLOWED_ORIGINS.includes(o)) return json(req, { ok: false, error: 'origin' }, 403);
      let b;
      try { b = await req.json(); } catch { return json(req, { ok: false, error: 'json' }, 400); }
      const lat = Number(b.lat), lon = Number(b.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        return json(req, { ok: false, error: 'coords' }, 400);
      const la = Math.round(lat * 10) / 10, lo = Math.round(lon * 10) / 10, k = la.toFixed(1) + ',' + lo.toFixed(1);
      const all = (await env.SITES.get(KEY, 'json')) || {};
      if (!all[k] && Object.keys(all).length >= MAX_SITES) return json(req, { ok: false, error: 'full' }, 507);
      const day = new Date().toISOString().slice(0, 10);
      const s = all[k] || { lat: la, lon: lo, name: clean(b.name, 60), cc: clean(b.cc, 2).toUpperCase(), n: 0, first: day };
      s.n += 1; s.last = day;
      all[k] = s;
      await env.SITES.put(KEY, JSON.stringify(all));
      return json(req, { ok: true });
    }

    return json(req, { ok: false, error: 'not found' }, 404);
  },
};
