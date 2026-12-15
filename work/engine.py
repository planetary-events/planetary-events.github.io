"""Moteur de calcul : positions des satellites galiléens (théorie E5, Meeus ch.44 via PyMeeus),
détection des phénomènes mutuels et des transits."""
import math
from functools import lru_cache
from pymeeus.Epoch import Epoch
from pymeeus.JupiterMoons import JupiterMoons as JM

RJ_KM = 71492.0
RADII_KM = {1: 1821.6, 2: 1560.8, 3: 2631.2, 4: 2410.3}
RAD = {k: v / RJ_KM for k, v in RADII_KM.items()}
VMAG = {1: 4.97, 2: 5.29, 3: 4.61, 4: 5.65}
FLAT = 1.071374  # facteur Y (aplatissement) utilisé par Meeus
NAMES = {1: "Io", 2: "Europe", 3: "Ganymède", 4: "Callisto"}


@lru_cache(maxsize=400000)
def geo(jd):
    return JM.rectangular_positions_jovian_equatorial(Epoch(jd))


@lru_cache(maxsize=4000)
def _dr(jdr):
    d, tau, l, b, r = JM.calculate_delta(Epoch(jdr))
    return d, r


def lt_shift(jd):
    d, r = _dr(round(jd, 1))
    return (d - r) * 0.0057755183


@lru_cache(maxsize=400000)
def sol(jd):
    # positions vues du Soleil, décalées pour que l'instant corresponde à l'observation terrestre
    return JM.rectangular_positions_jovian_equatorial(Epoch(jd - lt_shift(jd)), solar=True)


def sep2(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def sun_half_angle(jd):
    # distance héliocentrique de Jupiter ~ via pymeeus
    from pymeeus.Jupiter import Jupiter
    l, b, r = Jupiter.geometric_heliocentric_position(Epoch(jd))
    return 696000.0 / (r * 1.495978707e8)


def golden_min(f, a, b, tol=1e-6):
    g = (math.sqrt(5) - 1) / 2
    c, d = b - g * (b - a), a + g * (b - a)
    fc, fd = f(c), f(d)
    while b - a > tol:
        if fc < fd:
            b, d, fd = d, c, fc
            c = b - g * (b - a); fc = f(c)
        else:
            a, c, fc = c, d, fd
            d = a + g * (b - a); fd = f(d)
    x = (a + b) / 2
    return x, f(x)


def bisect(f, a, b, tol=1e-6):
    fa = f(a)
    for _ in range(60):
        m = (a + b) / 2
        fm = f(m)
        if (fm > 0) == (fa > 0):
            a, fa = m, fm
        else:
            b = m
        if b - a < tol:
            break
    return (a + b) / 2


def circle_overlap(r1, r2, d):
    if d >= r1 + r2:
        return 0.0
    if d <= abs(r1 - r2):
        return math.pi * min(r1, r2) ** 2
    a = r1 * r1 * math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1))
    b = r2 * r2 * math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2))
    c = 0.5 * math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2))
    return a + b - c


def flux_frac(i, j):
    """fraction du flux combiné apportée par j"""
    fi, fj = 10 ** (-0.4 * VMAG[i]), 10 ** (-0.4 * VMAG[j])
    return fj / (fi + fj)


def eclipse_loss(rt, rs, dz_km, theta, d):
    """Fraction de lumière perdue par la cible (rayon rt, km) éclipsée par un satellite (rayon rs, km)
    distant de dz_km le long de la direction solaire ; d = distance (km) entre centre cible et axe d'ombre."""
    alpha = rs / dz_km  # rayon apparent du satellite éclipsant vu depuis la cible (rad)
    sun_area = math.pi * theta ** 2
    n = 40
    tot = lost = 0.0
    for ix in range(n):
        for iy in range(n):
            x = -rt + (ix + 0.5) * 2 * rt / n
            y = -rt + (iy + 0.5) * 2 * rt / n
            if x * x + y * y > rt * rt:
                continue
            tot += 1
            rho = math.hypot(x + d, y)
            psi = rho / dz_km
            lost += circle_overlap(theta, alpha, psi) / sun_area
    return lost / tot


def find_mutual(jd0, jd1, step=10 / 1440):
    """Retourne la liste des phénomènes mutuels (calcul maison)."""
    out = []
    n = int((jd1 - jd0) / step) + 1
    grid = [jd0 + k * step for k in range(n)]
    pairs = [(i, j) for i in range(1, 5) for j in range(i + 1, 5)]
    for kind in ("OC", "EC"):
        F = geo if kind == "OC" else sol
        for (i, j) in pairs:
            s = [sep2(F(t)[i - 1], F(t)[j - 1]) for t in grid]
            for k in range(1, n - 1):
                if s[k] <= s[k - 1] and s[k] <= s[k + 1]:
                    lim = RAD[i] + RAD[j] + 0.35
                    if s[k] > lim:
                        continue
                    f = lambda t: sep2(F(t)[i - 1], F(t)[j - 1])
                    tm, smin = golden_min(f, grid[k - 1], grid[k + 1])
                    P = F(tm)
                    # qui est devant ? (Z plus petit = plus proche de la Terre / du Soleil)
                    a, b = (i, j) if P[i - 1][2] < P[j - 1][2] else (j, i)
                    if kind == "OC":
                        R = RAD[a] + RAD[b]
                        if smin >= R:
                            continue
                        g = lambda t: sep2(F(t)[i - 1], F(t)[j - 1]) - R
                        t1 = bisect(g, tm - 0.1, tm)
                        t2 = bisect(g, tm, tm + 0.1)
                        imp = smin / R
                        dkm = smin * RJ_KM
                        lost = circle_overlap(RADII_KM[a], RADII_KM[b], dkm) / (math.pi * RADII_KM[b] ** 2)
                        if dkm <= RADII_KM[a] - RADII_KM[b]:
                            sub = "T"
                        elif dkm <= RADII_KM[b] - RADII_KM[a]:
                            sub = "A"
                        else:
                            sub = "P"
                        df = lost * flux_frac(a, b)
                        out.append(dict(kind="OC", a=a, b=b, t1=t1, t2=t2, tm=tm, imp=imp, sub=sub, df=df))
                    else:
                        theta = sun_half_angle(tm)
                        dz = abs(P[b - 1][2] - P[a - 1][2]) * RJ_KM
                        rpen = RADII_KM[a] + dz * theta
                        rumb = RADII_KM[a] - dz * theta
                        R = (RADII_KM[b] + rpen) / RJ_KM
                        if smin >= R:
                            continue
                        g = lambda t: sep2(F(t)[i - 1], F(t)[j - 1]) - R
                        t1 = bisect(g, tm - 0.1, tm)
                        t2 = bisect(g, tm, tm + 0.1)
                        dkm = smin * RJ_KM
                        imp = smin / R
                        if dkm >= RADII_KM[b] + rumb:
                            sub = "p"
                        elif dkm <= rumb - RADII_KM[b]:
                            sub = "T"
                        elif dkm <= RADII_KM[b] - rumb:
                            sub = "A"
                        else:
                            sub = "P"
                        lost = eclipse_loss(RADII_KM[b], RADII_KM[a], dz, theta, dkm)
                        df = lost  # IMCCE : chute relative au seul satellite éclipsé
                        out.append(dict(kind="EC", a=a, b=b, t1=t1, t2=t2, tm=tm, imp=imp, sub=sub, df=df,
                                        dz=dz, rpen=rpen, rumb=rumb))
    out.sort(key=lambda e: e["t1"])
    return out


def on_disk(p):
    return p[0] ** 2 + (p[1] * FLAT) ** 2 < 1.0 and p[2] < 0
