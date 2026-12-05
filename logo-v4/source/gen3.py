#!/usr/bin/env python3
"""ΗΧΟΔΙΑΚΟΣΜΗΣΗ — v4 abstract marks (shapely geometry -> SVG)."""
import math, os, sys
from shapely.geometry import Point, Polygon, box, LineString
from shapely import affinity
from shapely.ops import unary_union

OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/logo/out4'
os.makedirs(OUT, exist_ok=True)
Q = 256

def circ(x, y, r):
    return Point(x, y).buffer(r, quad_segs=Q)

def round_corners(g, r):
    return g.buffer(-r, quad_segs=32, join_style='round').buffer(r, quad_segs=32, join_style='round')

def to_d(g):
    polys = [g] if g.geom_type == 'Polygon' else list(g.geoms)
    d = []
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in c) + 'Z')
    return ' '.join(d)

def fit(g, size=200, pad=0):
    """translate/scale geometry into a size x size box, centred."""
    minx, miny, maxx, maxy = g.bounds
    s = (size - 2 * pad) / max(maxx - minx, maxy - miny)
    g = affinity.scale(g, s, s, origin=(0, 0))
    minx, miny, maxx, maxy = g.bounds
    return affinity.translate(g, size / 2 - (minx + maxx) / 2, size / 2 - (miny + maxy) / 2)

# ---- M1 "Crescent arch": headband thins at the crown, swells into the cups ----
def m1():
    ring = circ(0, 0, 100).difference(circ(0, -15, 79))
    g = ring.difference(box(-200, 34, 200, 200))
    return round_corners(g, 2.5)

# ---- M2 "Split arch": the same crescent split at the crown -> two ears / ( ) sound ----
def m2():
    g = m1().difference(box(-6, -200, 6, 0))
    dot = circ(0, 12, 13)
    return unary_union([round_corners(g, 2.0), dot])

# ---- M3 "Swoosh": asymmetric, dynamic loop (motion), thick cup end with a blade cut ----
def m3():
    ring = circ(0, 0, 100).difference(circ(-17, -12, 77))
    # open the loop on the lower-left with an angled cut
    cut = Polygon([(0, 0), (-260, 40), (-160, 260), (10, 260)])
    g = ring.difference(cut)
    g = affinity.scale(g, 1.0, 0.82)
    g = affinity.rotate(g, -14, origin=(0, 0))
    inner = circ(0, 0, 30).difference(circ(-9, -7, 21))  # small inner cup
    inner = inner.difference(Polygon([(0, 0), (-80, 10), (-60, 80), (5, 80)]))
    inner = affinity.rotate(affinity.scale(inner, 1, .82), -14, origin=(0, 0))
    inner = affinity.translate(inner, 16, 10)
    return round_corners(unary_union([g, inner]), 1.5)

# ---- M4 "Monoline": headphones in one continuous stroke, tail becomes a sound wave ----
def m4():
    pts = []
    # left cup: from bottom up
    for t in range(0, 21):
        pts.append((-70, 40 - t * 2))
    for i in range(0, 181):  # headband
        a = math.radians(180 + i)
        pts.append((70 * math.cos(a), 70 * math.sin(a)))
    for t in range(0, 21):
        pts.append((70, t * 2))
    # tail: curve back into a short decaying wave to the right
    for i in range(0, 121):
        x = 70 + i * 0.9
        y = 40 - 18 * math.sin(i / 120 * math.pi * 2.2) * (1 - i / 140)
        pts.append((x, y))
    line = LineString(pts).simplify(0.05)
    return line.buffer(9, quad_segs=32, cap_style='round', join_style='round')

MARKS = {'M1-crescent': m1, 'M2-split': m2, 'M3-swoosh': m3, 'M4-monoline': m4}

if __name__ == '__main__':
    for n, f in MARKS.items():
        g = fit(f(), 200, 18)
        d = to_d(g)
        for bg, fg in (('#0E0E10', '#F2EEE6'),):
            open(f'{OUT}/{n}.svg', 'w').write(
                f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">'
                f'<rect width="200" height="200" fill="{bg}"/><path d="{d}" fill="{fg}" fill-rule="evenodd"/></svg>')
    print('ok')
