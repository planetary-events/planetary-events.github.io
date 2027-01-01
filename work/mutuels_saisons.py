# Phénomènes mutuels des satellites galiléens pour les saisons de Jupiter autres que la saison intégrée.
#
# Entrée : les phénomènes mutuels de l'IMCCE déjà rangés dans work/saisons/jupiter-*.json (champ « mu »,
#          service SSP/Opale, heures UTC : début, fin, maximum — voir imcce_fetch.py et saisons_build.py).
# Sortie : champ « mev » de chaque fichier de saison : des phénomènes au même format que ceux de la saison
#          intégrée (work/data.json, fabriqués par process_imcce.py), pour que la page les traite avec le même code :
#          heures IMCCE (premier et dernier contact, maximum), type, paramètre d'impact, baisse d'éclat,
#          séquence d'images pour l'animation (recalée sur les heures IMCCE par la page, comme en 2026-2027),
#          vérification par le calcul E5 (champ e5), scène des quatre satellites.
#
# Usage : cd work && python3 mutuels_saisons.py [saison …]      (sans argument : toutes les saisons qui ont des « mu »)
#         python3 mutuels_saisons.py --verif                   (compare, sur 2026-2027, avec la campagne intégrée)
# Dépendances : pip install --break-system-packages pymeeus skyfield skyfield-data numpy
# Quand l'IMCCE publie une campagne détaillée (ex. PHEMU 2032), remplacer les « mu » de la saison par ses heures
# (ou étendre process_imcce.py comme pour 2026-2027), puis relancer ce script.
import json, math, sys, os, glob
from engine import geo, sol, find_mutual, RADII_KM, RJ_KM, FLAT, sun_half_angle, flux_frac, circle_overlap, eclipse_loss, sep2
from process_imcce import ms, delta_au, scene, sub_of, ecl_fields, DT, JD_UNIX0

HERE = os.path.dirname(os.path.abspath(__file__))
SAIS = os.path.join(HERE, "saisons")


def jd(v_ms):  # heure UTC (ms) -> jour julien TT
    return v_ms / 86400000 + JD_UNIX0 + DT


def campagne():  # phénomènes de la saison intégrée (campagne détaillée de l'IMCCE) : à ne pas dupliquer
    D = json.load(open(os.path.join(HERE, "data.json")))
    return [e for e in D["events"] if e["k"] in ("OC", "EC")]


def geom_min(kind, a, b, t1, t2):
    """plus courte distance (rayons joviens) entre les centres (OC) ou entre la cible et l'axe d'ombre (EC), et son instant"""
    F = geo if kind == "OC" else sol
    f = lambda t: math.sqrt(sep2(F(t)[a - 1], F(t)[b - 1]))
    lo, hi = t1 - 0.02, t2 + 0.02
    g = (math.sqrt(5) - 1) / 2
    c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    for _ in range(60):
        if f(c) < f(d): hi = d
        else: lo = c
        c, d = hi - g * (hi - lo), lo + g * (hi - lo)
    tm = (lo + hi) / 2
    return tm, f(tm)


def construit(rec, T0, calc):
    ty, a, b, t1, t2, tm = rec[0], rec[1], rec[2], rec[3], rec[4], rec[5]
    kind = ty[:2]
    t1, t2, tmi = jd(T0 + t1 * 100), jd(T0 + t2 * 100), jd(T0 + tm * 100)
    e = dict(kind=kind, a=a, b=b, t1=t1, t2=t2, tm=tmi, src="IMCCE", srcd="IMCCE (phénomènes des satellites)")
    dur = (t2 - t1) * 1440
    c = None
    for x in calc:
        if x["kind"] != kind or x["a"] != a or x["b"] != b: continue
        dd = abs(x["t1"] - t1)
        if dd < max(6 / 1440, 0.45 * dur / 1440) and (c is None or dd < abs(c["t1"] - t1)): c = x
    if c:
        e["c5"] = dict(t1=c["t1"], t2=c["t2"], imp=c["imp"])
        e["imp"] = c["imp"]
        if kind == "EC": e.update(dz=c["dz"], rpen=c["rpen"], rumb=c["rumb"])
        lost = c["df"] if kind == "EC" else c["df"] / flux_frac(a, b)
    else:   # hors calcul E5 (phénomène rasant) : géométrie au maximum IMCCE
        if kind == "EC": ecl_fields(e, tmi)
        tg, dmin = geom_min(kind, a, b, t1, t2)
        dkm = dmin * RJ_KM
        if kind == "OC":
            e["imp"] = dkm / (RADII_KM[a] + RADII_KM[b])
            lost = circle_overlap(RADII_KM[a], RADII_KM[b], dkm) / (math.pi * RADII_KM[b] ** 2)
        else:
            e["imp"] = dkm / (RADII_KM[b] + e["rpen"])
            lost = eclipse_loss(RADII_KM[b], RADII_KM[a], e["dz"], sun_half_angle(tmi), dkm)
    # baisse d'éclat, même convention que la campagne : occultation = part du flux combiné des deux satellites,
    # éclipse = part du seul satellite éclipsé
    df = lost * flux_frac(a, b) if kind == "OC" else lost
    e["df"] = df
    e["dm"] = -2.5 * math.log10(max(1e-6, 1 - df))
    e["sub"] = sub_of(e)
    return e


def evenement(e, i):
    """même construction que process_imcce.main() pour la saison intégrée"""
    t1, t2 = e["t1"], e["t2"]
    tm = (t1 + t2) / 2
    dau = delta_au(tm)
    rj_as = 98.57 / dau
    P = geo(tm); tgt = P[e["b"] - 1]
    rc = math.hypot(tgt[0], tgt[1]); rl = math.sqrt(tgt[0] ** 2 + (tgt[1] * FLAT) ** 2)
    ev = dict(id=i, k=e["kind"], a=e["a"], b=e["b"], sub=e["sub"], imp=round(e["imp"], 3), df=round(e["df"] * 100, 1),
              t1=ms(t1), t2=ms(t2), tm=ms(tm), dur=round((t2 - t1) * 1440, 2), src=e["src"], srcd=e["srcd"],
              dm=round(e["dm"], 3), dc=round(rc * rj_as, 1), dl=round((rl - 1) * rj_as, 1),
              disk=int(rl < 1 and tgt[2] < 0), rj=round(rj_as, 2), dau=round(dau, 3))
    half = max(15.0, (t2 - t1) * 1440 / 2 + 5); n = int(half); fr = []
    for k in range(-n, n + 1):
        t = e["tm"] + k / 1440
        Q = geo(t) if e["kind"] == "OC" else sol(t)
        fr.append([round((Q[e["a"] - 1][0] - Q[e["b"] - 1][0]) * RJ_KM), round((Q[e["a"] - 1][1] - Q[e["b"] - 1][1]) * RJ_KM)])
    if e.get("c5"): ev["e5"] = [ms(e["c5"]["t1"]), ms(e["c5"]["t2"]), round(e["c5"]["imp"], 3)]
    ev["fr"] = fr; ev["half"] = n
    if e["kind"] == "EC":
        ev["ru"] = round(e["rumb"]); ev["rp"] = round(e["rpen"]); ev["dz"] = round(e["dz"]); ev["th"] = sun_half_angle(tm)
    ev["sc"] = scene(tm)
    return ev


def traite(lab, CAMP, ecrire=True):
    fn = os.path.join(SAIS, f"jupiter-{lab}.json"); S = json.load(open(fn)); T0 = S["T0"]
    mu = S.get("mu") or []
    recs = []
    for r in mu:
        t1 = T0 + r[3] * 100
        if any(c["k"] == r[0][:2] and c["a"] == r[1] and c["b"] == r[2] and abs(c["t1"] - t1) < 15 * 60000 for c in CAMP):
            continue   # déjà dans la campagne détaillée intégrée (elle apparaît aussi dans cette saison)
        recs.append(r)
    if not recs:
        if "mev" in S: del S["mev"]
        if ecrire: json.dump(S, open(fn, "w"), separators=(",", ":"), ensure_ascii=False)
        print(lab, ": aucun phénomène mutuel hors campagne"); return []
    j0 = min(jd(T0 + r[3] * 100) for r in recs) - 0.3; j1 = max(jd(T0 + r[4] * 100) for r in recs) + 0.3
    calc = find_mutual(j0, j1)
    out = [evenement(construit(r, T0, calc), i) for i, r in enumerate(sorted(recs, key=lambda r: r[3]))]
    S["mev"] = out
    if ecrire: json.dump(S, open(fn, "w"), separators=(",", ":"), ensure_ascii=False)
    n5 = sum(1 for e in out if "e5" in e)
    print(f"{lab} : {len(out)} phénomènes mutuels (retrouvés par le calcul E5 : {n5})", flush=True)
    return out


def verif():
    """2026-2027 : phénomènes reconstruits depuis les « mu » SSP, comparés à la campagne détaillée intégrée"""
    CAMP = campagne()
    S = json.load(open(os.path.join(SAIS, "jupiter-2026-2027.json"))); T0 = S["T0"]
    recs = S["mu"][:40]
    j0 = min(jd(T0 + r[3] * 100) for r in recs) - 0.3; j1 = max(jd(T0 + r[4] * 100) for r in recs) + 0.3
    calc = find_mutual(j0, j1)
    for r in recs:
        e = evenement(construit(r, T0, calc), 0)
        c = next((c for c in CAMP if c["k"] == e["k"] and c["a"] == e["a"] and c["b"] == e["b"] and abs(c["t1"] - e["t1"]) < 15 * 60000), None)
        if not c: print("pas dans la campagne", e["k"], e["a"], e["b"], e["t1"]); continue
        print(f'{e["k"]} {e["a"]}>{e["b"]} t1 {(e["t1"]-c["t1"])/1000:+.0f}s t2 {(e["t2"]-c["t2"])/1000:+.0f}s sub {e["sub"]}/{c["sub"]} imp {e["imp"]}/{c["imp"]} df {e["df"]}/{c["df"]} dm {e["dm"]}/{c["dm"]}')


if __name__ == "__main__":
    os.chdir(HERE)
    if "--verif" in sys.argv: verif(); sys.exit()
    CAMP = campagne()
    labs = [a for a in sys.argv[1:] if not a.startswith("-")] or \
        [os.path.basename(f)[8:-5] for f in sorted(glob.glob(os.path.join(SAIS, "jupiter-*.json"))) if (json.load(open(f)).get("mu") or [])]
    for lab in labs: traite(lab, CAMP)
