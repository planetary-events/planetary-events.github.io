import json, math
import numpy as np
from pymeeus.Epoch import Epoch
from pymeeus.JupiterMoons import JupiterMoons as JM
from engine import geo, sol, RAD, RADII_KM, RJ_KM, FLAT, sun_half_angle, lt_shift
from skyfield.api import load, wgs84
from skyfield_data import get_skyfield_data_path

DT = 69.2 / 86400.0  # ΔT = TT - UT (jours)
JD_UNIX0 = 2440587.5

ts = load.timescale(builtin=True)
eph = load(get_skyfield_data_path() + "/de421.bsp")
earth, sun, jup = eph["earth"], eph["sun"], eph["jupiter barycenter"]
liege = earth + wgs84.latlon(50.6326, 5.5797, elevation_m=180)


def ms(jd_tt):  # TT -> timestamp ms UTC
    return round((jd_tt - DT - JD_UNIX0) * 86400000)


def alts(jd_tt_list):
    t = ts.tt_jd(np.array(jd_tt_list))
    o = liege.at(t)
    a_s = o.observe(sun).apparent().altaz()[0].degrees
    a_j = o.observe(jup).apparent().altaz()[0].degrees
    return a_s, a_j


def delta_au(jd):
    d, tau, l, b, r = JM.calculate_delta(Epoch(jd))
    return d


def kabsch(P, Q):
    """rotation R telle que R@P ≈ Q (P,Q: 3xN)"""
    H = P @ Q.T
    U, S, Vt = np.linalg.svd(H)
    d = np.sign(np.linalg.det(Vt.T @ U.T))
    D = np.diag([1, 1, d])
    return Vt.T @ D @ U.T


def scene(jd):
    """positions apparentes (repère équatorial jovien, rayons joviens) des 4 satellites + ombres sur le disque"""
    G = np.array(geo(jd)).T
    S = np.array(sol(jd)).T
    R = kabsch(S, G)
    out = []
    for i in range(4):
        x, y, z = G[:, i]
        sx, sy, sz = S[:, i]
        ecl = (sx ** 2 + (sy * FLAT) ** 2 < 1 and sz > 0)  # dans l'ombre de Jupiter
        hid = (x ** 2 + (y * FLAT) ** 2 < 1 and z > 0)  # derrière le disque
        sh = None
        if sx ** 2 + (sy * FLAT) ** 2 < 1 and sz < 0:
            zz = -math.sqrt(max(0.0, 1 - sx ** 2 - (sy * FLAT) ** 2))
            p = R @ np.array([sx, sy, zz])
            sh = [round(p[0], 4), round(p[1], 4)]
        o = [round(x, 3), round(y, 3), round(z, 1), int(ecl) + 2 * int(hid)]
        if sh:
            o += [round(sh[0], 3), round(sh[1], 3)]
        out.append(o)
    return out


def parse_imcce():
    rows = []
    for L in open("imcce2026.txt", encoding="utf-8"):
        p = L.split()
        y, m, d = map(int, p[0].split("-"))
        hh, mm, ss = p[1].split(":")
        jd = Epoch(y, m, d + (int(hh) + int(mm) / 60 + float(ss) / 3600) / 24).jde()
        nums = [float(v) for v in p[6:]]
        imp = nums[0]
        if len(nums) == 4:
            df, dr, s = nums[1:]
        else:
            df, dr, s = 0.0, nums[1], nums[2]
        rows.append(dict(t1=jd, dur=float(p[2]), a=int(p[3]) - 500, kind=p[4][:2].replace("É", "E"),
                         sub=p[4][3], b=int(p[5]) - 500, imp=imp, df=df / 100, dr=dr))
    return rows


def jd_of_ms(v):
    return v / 86400000 + JD_UNIX0 + DT


def sub_of(e):
    ra, rb = RADII_KM[e["a"]], RADII_KM[e["b"]]
    if e["kind"] == "OC":
        d = e["imp"] * (ra + rb)
        return "T" if d <= ra - rb else ("A" if d <= rb - ra else "P")
    R = rb + e["rpen"]; d = e["imp"] * R; ru = e["rumb"]
    if d >= rb + ru: return "p"
    if d <= ru - rb: return "T"
    if d <= rb - ru: return "A"
    return "P"


def ecl_fields(e, tm):
    P = sol(tm); theta = sun_half_angle(tm)
    dz = abs(P[e["b"] - 1][2] - P[e["a"] - 1][2]) * RJ_KM
    e.update(dz=dz, rpen=RADII_KM[e["a"]] + dz * theta, rumb=RADII_KM[e["a"]] - dz * theta)


def build_mutual(raw):
    """Phénomènes mutuels : liste MULTI-SAT (IMCCE) + phénomènes devant le disque de Jupiter
    (PDF IMCCE 2026 ou calcul E5), la géométrie des animations venant du calcul E5."""
    from engine import flux_frac
    calc = []
    for e in sorted(raw["mutual"], key=lambda e: e["t1"]):
        dup = next((f for f in calc if f["kind"] == e["kind"] and f["a"] == e["a"] and f["b"] == e["b"]
                    and e["t1"] < f["t2"] + 2 / 1440 and f["t1"] < e["t2"] + 2 / 1440), None)
        if dup:
            if e["imp"] < dup["imp"]:
                for k in ("tm", "imp", "sub", "df", "dz", "rpen", "rumb"):
                    if k in e: dup[k] = e[k]
            dup["t1"] = min(dup["t1"], e["t1"]); dup["t2"] = max(dup["t2"], e["t2"])
            continue
        calc.append(e)
    P = json.load(open("imcce/parsed.json"))
    pdf = parse_imcce()
    out, used = [], set()
    def find_calc(kind, a, b, t1, dur):
        best = None
        for i, c in enumerate(calc):
            if i in used or c["kind"] != kind or c["a"] != a or c["b"] != b: continue
            d = abs(c["t1"] - t1)
            if d < max(6 / 1440, 0.45 * dur / 1440) and (best is None or d < best[0]): best = (d, i)
        if best: used.add(best[1]); return calc[best[1]]
        return None
    for m in P["ms"]:
        t1, t2 = jd_of_ms(m["t1"]), jd_of_ms(m["t2"])
        e = dict(kind=m["kind"], a=m["a"], b=m["b"], t1=t1, t2=t2, imp=m["imp"], dm=m["dm"], limb=m["limb"],
                 df=1 - 10 ** (-0.4 * m["dm"]), src="IMCCE", srcd="IMCCE (MULTI-SAT)")
        c = find_calc(m["kind"], m["a"], m["b"], t1, m["dur"])
        e["tm"] = c["tm"] if c else (t1 + t2) / 2
        if c: e["c5"] = dict(t1=c["t1"], t2=c["t2"], imp=c["imp"])
        if m["kind"] == "EC":
            if c and "dz" in c: e.update(dz=c["dz"], rpen=c["rpen"], rumb=c["rumb"])
            else: ecl_fields(e, e["tm"])
        r = next((r for r in pdf if r["kind"] == m["kind"] and r["a"] == m["a"] and r["b"] == m["b"] and abs(r["t1"] - t1) < max(6 / 1440, 0.45 * m["dur"] / 1440)), None)
        e["sub"] = r["sub"] if r else (c["sub"] if c else sub_of(e))
        out.append(e)
    # lignes du PDF IMCCE 2026 absentes de MULTI-SAT (devant le disque ou au ras du limbe)
    for r in pdf:
        if any(o["kind"] == r["kind"] and o["a"] == r["a"] and o["b"] == r["b"] and abs(o["t1"] - r["t1"]) < max(6 / 1440, 0.45 * r["dur"] / 1440) for o in out):
            continue
        t1 = r["t1"]; t2 = t1 + r["dur"] / 1440
        df = r["df"] if r["kind"] == "OC" else r["df"] * flux_frac(r["a"], r["b"])
        e = dict(kind=r["kind"], a=r["a"], b=r["b"], t1=t1, t2=t2, imp=r["imp"], df=df,
                 dm=-2.5 * math.log10(max(1e-6, 1 - df)), limb=None, src="IMCCE", srcd="IMCCE (éphémérides 2026)")
        c = find_calc(r["kind"], r["a"], r["b"], t1, r["dur"])
        e["tm"] = c["tm"] if c else (t1 + t2) / 2
        if c: e["c5"] = dict(t1=c["t1"], t2=c["t2"], imp=c["imp"])
        if r["kind"] == "EC":
            if c and "dz" in c: e.update(dz=c["dz"], rpen=c["rpen"], rumb=c["rumb"])
            else: ecl_fields(e, e["tm"])
        e["sub"] = r["sub"]
        out.append(e)
        print("ajout PDF IMCCE :", r["kind"], r["a"], r["b"], r["t1"], r["dr"])
    # calcul E5 : phénomènes devant le disque non couverts par l'IMCCE
    for i, c in enumerate(calc):
        if i in used: continue
        if any(o["kind"] == c["kind"] and o["a"] == c["a"] and o["b"] == c["b"] and abs(o["t1"] - c["t1"]) < 10 / 1440 for o in out):
            continue
        tg = geo(c["tm"])[c["b"] - 1]
        if not (tg[0] ** 2 + (tg[1] * FLAT) ** 2 < 1 and tg[2] < 0):
            continue
        df = c["df"] if c["kind"] == "OC" else c["df"] * flux_frac(c["a"], c["b"])
        e = dict(c, df=df, dm=-2.5 * math.log10(max(1e-6, 1 - df)), limb=None, src="E5", srcd="Calcul E5 (devant le disque, hors liste IMCCE)")
        out.append(e)
        print("ajout E5 devant le disque :", c["kind"], c["a"], c["b"], c["t1"])
    out.sort(key=lambda e: e["t1"])
    print("phénomènes mutuels :", len(out))
    return out


def imcce_transits():
    P = json.load(open("imcce/parsed.json"))
    lo, hi = Epoch(2026, 5, 9).jde(), Epoch(2027, 8, 14).jde()
    out = []
    for o in P["iv"]:
        t1, t2 = jd_of_ms(o["t1"]), jd_of_ms(o["t2"])
        if t2 < lo or t1 > hi: continue
        out.append(dict(kind=o["kind"], s=o["s"], t1=t1, t2=t2))
    return out


def main():
    raw = json.load(open("raw.json"))
    mutual = build_mutual(raw)
    events = []
    for e in mutual:
        t1, t2 = e["t1"], e["t2"]
        imp, sub, df = e["imp"], e["sub"], e["df"]
        tm = (t1 + t2) / 2
        # décalage entre géométrie calculée et valeurs retenues
        shift = tm - e["tm"]
        dau = delta_au(tm)
        rj_as = 98.57 / dau
        P = geo(tm)
        tgt = P[e["b"] - 1]
        rc = math.hypot(tgt[0], tgt[1])
        rl = math.sqrt(tgt[0] ** 2 + (tgt[1] * FLAT) ** 2)
        ev = dict(id=len(events), k=e["kind"], a=e["a"], b=e["b"], sub=sub, imp=round(imp, 3),
                  df=round(df * 100, 1), t1=ms(t1), t2=ms(t2), tm=ms(tm), dur=round((t2 - t1) * 1440, 2),
                  src=e["src"], srcd=e["srcd"], dm=round(e["dm"], 3), dc=round(rc * rj_as, 1),
                  dl=round(e["limb"], 1) if e.get("limb") is not None else round((rl - 1) * rj_as, 1),
                  disk=int(rl < 1 and tgt[2] < 0), rj=round(rj_as, 2), dau=round(dau, 3))
        # séquence pour l'animation : offsets (km) de l'objet occultant / de l'axe d'ombre par rapport à la cible
        half = max(15.0, (t2 - t1) * 1440 / 2 + 5)
        n = int(half)
        fr = []
        for k in range(-n, n + 1):
            t = e["tm"] + k / 1440
            if e["kind"] == "OC":
                Q = geo(t)
            else:
                Q = sol(t)
            dx = (Q[e["a"] - 1][0] - Q[e["b"] - 1][0]) * RJ_KM
            dy = (Q[e["a"] - 1][1] - Q[e["b"] - 1][1]) * RJ_KM
            fr.append([round(dx), round(dy)])
        if e.get("c5"): ev["e5"] = [ms(e["c5"]["t1"]), ms(e["c5"]["t2"]), round(e["c5"]["imp"], 3)]
        ev["fr"] = fr
        ev["half"] = n
        if e["kind"] == "EC":
            ev["ru"] = round(e["rumb"]); ev["rp"] = round(e["rpen"])
            ev["dz"] = round(e["dz"]); ev["th"] = sun_half_angle(tm)
        ev["sc"] = scene(tm)
        events.append(ev)

    # doubles transits -------------------------------------------------------
    objs = imcce_transits()
    objs.sort(key=lambda o: o["t1"])
    # instants de changement
    cuts = sorted(set([o["t1"] for o in objs] + [o["t2"] for o in objs]))
    segs = []
    for u, v in zip(cuts[:-1], cuts[1:]):
        mid = (u + v) / 2
        act = [o for o in objs if o["t1"] < mid < o["t2"]]
        sats = set(o["s"] for o in act)
        if len(sats) >= 2:
            segs.append((u, v, act))
    episodes = []
    for u, v, act in segs:
        if episodes and abs(episodes[-1]["t2"] - u) < 1e-6:
            episodes[-1]["t2"] = v; episodes[-1]["segs"].append((u, v, act))
        else:
            episodes.append(dict(t1=u, t2=v, segs=[(u, v, act)]))
    dts = []
    for ep in episodes:
        nS = max(sum(1 for o in a if o["kind"] == "S") for _, _, a in ep["segs"])
        sh_sats = max(len(set(o["s"] for o in a if o["kind"] == "S")) for _, _, a in ep["segs"])
        mo_sats = max(len(set(o["s"] for o in a if o["kind"] == "T")) for _, _, a in ep["segs"])
        nsat = max(len(set(o["s"] for o in a)) for _, _, a in ep["segs"])
        if nsat >= 3:
            cat = "triple"
        elif sh_sats >= 2:
            cat = "ombres"
        elif mo_sats >= 2:
            cat = "satellites"
        else:
            cat = "mixte"
        involved = {}
        for _, _, a in ep["segs"]:
            for o in a:
                involved[(o["kind"], o["s"], round(o["t1"], 6))] = o
        inv = sorted(involved.values(), key=lambda o: o["t1"])
        t1, t2 = ep["t1"], ep["t2"]
        # durée minimale significative : 2 min
        if (t2 - t1) * 1440 < 2:
            continue
        lo = min(o["t1"] for o in inv); hi = max(o["t2"] for o in inv)
        a0 = max(lo, t1 - 15 / 1440) - 5 / 1440; a1 = min(hi, t2 + 15 / 1440) + 5 / 1440
        stp = 2 / 1440
        frames = []
        t = a0
        while t <= a1 + 1e-9:
            frames.append([ms(t), scene(t)]); t += stp
        dau = delta_au((t1 + t2) / 2)
        dts.append(dict(id=len(events) + len(dts), k="DT", cat=cat, t1=ms(t1), t2=ms(t2), tm=ms((t1 + t2) / 2),
                        dur=round((t2 - t1) * 1440, 1), rj=round(98.57 / dau, 2),
                        objs=[dict(k=o["kind"], s=o["s"], t1=ms(o["t1"]), t2=ms(o["t2"])) for o in inv],
                        fs=[f[0] for f in frames][0], fstep=120000, frames=[f[1] for f in frames], src="E5"))
    allev = events + dts
    # visibilité Liège (début, milieu, fin)
    for ev in allev:
        jds = [ev["t1"] / 86400000 + JD_UNIX0 + DT, ev["tm"] / 86400000 + JD_UNIX0 + DT, ev["t2"] / 86400000 + JD_UNIX0 + DT]
        a_s, a_j = alts(jds)
        ev["sun"] = [round(float(x), 1) for x in a_s]
        ev["jup"] = [round(float(x), 1) for x in a_j]
    # pour les doubles transits : fraction observable de nuit
    for ev in dts:
        n = max(2, int(ev["dur"] / 2))
        jds = [ (ev["t1"] + (ev["t2"] - ev["t1"]) * k / (n - 1)) / 86400000 + JD_UNIX0 + DT for k in range(n)]
        a_s, a_j = alts(jds)
        ok = [(s < -12 and j > 10) for s, j in zip(a_s, a_j)]
        ev["nightfrac"] = round(sum(ok) / len(ok), 2)
        idx = [k for k, v in enumerate(ok) if v]
        ev["nightwin"] = [ms(jds[idx[0]]), ms(jds[idx[-1]])] if idx else None

    # fond du graphique : par nuit locale (12h -> 12h), soleil et Jupiter toutes les 10 min
    d0 = Epoch(2026, 5, 9).jde(); d1 = Epoch(2027, 8, 14).jde()
    days = []
    jd = math.floor(d0 - 0.5) + 0.5 + 0.5 - 1 / 24  # midi local CET ~ 11h UT
    step = 10 / 1440
    while jd < d1:
        jds = [jd + k * step for k in range(144)]
        a_s, a_j = alts(jds)
        days.append(dict(t0=ms(jd), s=[int(round(x)) for x in a_s], j=[int(round(x)) for x in a_j]))
        jd += 1
    meta = dict(generated="2026-11-30", site=dict(name="Liège", lat=50.6326, lon=5.5797),
                dT=69.2, nImcce=sum(1 for e in events if e["src"] == "IMCCE"))
    json.dump(dict(meta=meta, events=allev, days=days), open("data.json", "w"), separators=(",", ":"))
    print(len(events), "mutuels", len(dts), "doubles transits", len(days), "jours")
    from collections import Counter
    print(Counter(d["cat"] for d in dts))


if __name__ == "__main__":
    main()
