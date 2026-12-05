import math, sys
sys.path.insert(0, '/home/claude/logo')
from gen3 import *

def bezier(p0,p1,p2,p3,n=80):
    out=[]
    for i in range(n+1):
        t=i/n; u=1-t
        out.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return out

def brush(pts, wfun, step=1):
    n=len(pts); parts=[]
    for i in range(0,n-1,step):
        t=i/(n-1); r=wfun(t)/2
        a=Point(pts[i]).buffer(r, quad_segs=24); b=Point(pts[i+1]).buffer(wfun((i+1)/(n-1))/2, quad_segs=24)
        parts.append(unary_union([a,b]).convex_hull)
    return unary_union(parts)

# A: arc + pods
def mA():
    band = circ(0,0,92).difference(circ(0,-5,80)).difference(box(-200,6,200,200))
    band = round_corners(band, 1.2)
    pods=[]
    for s in (-1,1):
        pod = circ(0,0,24).intersection(box(-24,-60,0 if s<0 else 24,60) if False else box(-30,-60,30,60))
        pod = affinity.scale(circ(0,0,1),22,34)
        half = pod.difference(box(0 if s<0 else -40, -40, 40 if s<0 else 0, 40))  # D shape, flat side inward
        half = affinity.translate(half, s*80, 26)
        pods.append(half)
    return unary_union([band,*pods])

# B: calligraphic brush headphones
def mB_old():
    p = bezier((-74,52),(-92,-20),(-70,-92),(0,-92),90) + bezier((0,-92),(70,-92),(94,-20),(76,52),90)[1:] + bezier((76,52),(70,74),(52,76),(44,62),40)[1:]
    N=len(p)
    def w(t):
        if t<0.12: return 30-8*(t/0.12)
        if t<0.5: return 22-17*((t-0.12)/0.38)
        if t<0.82: return 5+25*((t-0.5)/0.32)
        return 30*max(0.0,1-(t-0.82)/0.18)**1.2+1.5
    g = brush(p,w)
    g = g.difference(Polygon([(-140,48),(-40,68),(-40,140),(-140,140)]))  # angled cut at left cup
    return affinity.rotate(round_corners(g,1),-8,origin=(0,0))

def mB():
    p = bezier((-70,58),(-100,-10),(-78,-88),(0,-90),90) + bezier((0,-90),(78,-92),(100,-20),(80,30),90)[1:] + bezier((80,30),(70,60),(40,58),(30,40),50)[1:]
    def w(t):
        if t<0.15: return 36
        if t<0.55: return 36-30*((t-0.15)/0.4)
        if t<0.78: return 6+10*((t-0.55)/0.23)
        return 16*max(0.0,1-(t-0.78)/0.22)+0.8
    g = brush(p,w)
    g = g.difference(Polygon([(-150,40),(-30,70),(-30,150),(-150,150)]))
    blade = circ(58,40,26).difference(circ(46,30,22))
    blade = blade.difference(box(0,-100,200,32))
    return affinity.rotate(round_corners(unary_union([g]),1),-6,origin=(0,0))

# C: stencil disc
def mC():
    disc = circ(0,0,100)
    neg = unary_union([circ(0,-2,60), box(-60,-2,60,140)])
    g = disc.difference(neg)
    for s in (-1,1):
        ang = math.radians(90 + s*(90-14))  # radial direction 14 deg below horizontal
        slot = affinity.rotate(box(-4,0,4,140), math.degrees(ang)-90, origin=(0,0))
        g = g.difference(slot)
    return round_corners(g,1.5)

# D: radial equaliser arch
def mD():
    bars=[]; n=17
    L=[34,26,18,14,20,12,16,10,14,10,16,12,20,14,18,26,34]
    for i in range(n):
        a=math.radians(180+ i*180/(n-1))
        l=L[i]; r0=80
        cx,cy=(r0)*math.cos(a),(r0)*math.sin(a)
        bar=affinity.rotate(box(-3.6,-l/2,3.6,l/2), math.degrees(a)-90, origin=(0,0))
        bar=round_corners(bar,3.5)
        bars.append(affinity.translate(bar,cx,cy))
    for s in (-1,1):  # cups
        cup=round_corners(box(-11,-24,11,24),10)
        bars.append(affinity.translate(cup,s*80,30))
    return unary_union(bars)

M={'A-pods':mA,'B-brush':mB,'C-stencil':mC,'D-eqarch':mD}
for n,f in M.items():
    g=fit(f(),200,18); d=to_d(g)
    open(f'out4/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#0E0E10"/><path d="{d}" fill="#F2EEE6" fill-rule="evenodd"/></svg>')

def mB2():
    pts=[]; N=400
    th0, th1 = math.radians(160), math.radians(-60-360+360)  # go from 160deg (left low) over top to -60 (right, curling under)
    # angles measured in math convention with y up; we'll flip y later
    total = math.radians(160+60+40)  # sweep (deg) clockwise
    for i in range(N+1):
        t=i/N
        th = math.radians(200) - t*math.radians(290)   # 200deg -> -90deg clockwise (through top)
        r = 92 if t<0.7 else 92-40*((t-0.7)/0.3)**1.3
        pts.append((r*math.cos(th), -r*math.sin(th)))
    def w(t):
        if t<0.12: return 38
        if t<0.5: return 38-32*((t-0.12)/0.38)
        if t<0.72: return 6+8*math.sin((t-0.5)/0.22*math.pi/2)
        return 14*max(0.0,1-(t-0.72)/0.28)**0.9+0.6
    g=brush(pts,w)
    # flat angled cut on the thick start (cup)
    g=g.difference(affinity.rotate(box(-200,40,0,200),-12,origin=(-80,40)))
    return round_corners(g,1)
g=fit(mB2(),200,18); d=to_d(g)
open('out4/B2-swirl.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#0E0E10"/><path d="{d}" fill="#F2EEE6" fill-rule="evenodd"/></svg>')

def ell(cx,cy,rx,ry,rot=0):
    return affinity.rotate(affinity.scale(circ(0,0,1),rx,ry),rot,origin=(0,0)).__class__(affinity.translate(affinity.rotate(affinity.scale(circ(0,0,1),rx,ry),rot,origin=(0,0)),cx,cy))

def mE():
    pts=[]; N=300
    for i in range(N+1):
        t=i/N; th=math.radians(196)-t*math.radians(212)
        pts.append((95*math.cos(th), -80*math.sin(th)))
    w=lambda t: 15-9*t if t<0.6 else 9.6-1.6*(t-0.6)/0.4*0+0*(t)  # thick near viewer, thinner far
    band=brush(pts, lambda t: 16-9*min(t,0.75)/0.75)
    # cups: crescents (outer ellipse minus offset inner) for a blade look
    L = ell(-88,28,30,44,8).difference(ell(-70,24,22,38,8))
    R = ell(90,26,19,32,-8).difference(ell(80,23,13,28,-8))
    g=unary_union([band,L,R])
    return round_corners(g,1.2)

def mF():
    # solid perspective version: cups as filled blades, band thin
    pts=[]; N=300
    for i in range(N+1):
        t=i/N; th=math.radians(192)-t*math.radians(204)
        pts.append((92*math.cos(th), -84*math.sin(th)))
    band=brush(pts, lambda t: 13-7*t)
    L = ell(-86,30,26,42,6).difference(ell(-56,30,20,44,6))
    R = ell(88,28,17,30,-6).difference(ell(68,28,12,32,-6))
    return round_corners(unary_union([band,L,R]),1.2)

for n,f in {'E-perspective':mE,'F-perspective-solid':mF}.items():
    g=fit(f(),200,18); d=to_d(g)
    open(f'out4/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#0E0E10"/><path d="{d}" fill="#F2EEE6" fill-rule="evenodd"/></svg>')

def mG_parts():
    pts=[]; N=400
    for i in range(N+1):
        t=i/N; th=math.radians(218)-t*math.radians(208)
        pts.append((92*math.cos(th), -86*math.sin(th)))
    def w(t):
        return 44*(1-t)**1.5+4
    band=brush(pts,w)
    band=band.difference(affinity.rotate(box(-300,44,100,300),-14,origin=(-90,44)))
    blade = ell(86,46,27,40,-10).difference(ell(69,39,18,38,-10))
    return round_corners(band,1), round_corners(blade,0.8)
def mG():
    a,b=mG_parts(); return unary_union([a,b])
g=fit(mG(),200,18); d=to_d(g)
open('out4/G-swoosh.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#0E0E10"/><path d="{d}" fill="#F2EEE6" fill-rule="evenodd"/></svg>')
