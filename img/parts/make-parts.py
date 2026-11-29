# Cuts the logo headphones (img/hero-motion/hp.webp) into band / outer cap / ring / ear cushion per side,
# and writes the drawn internal parts (driver, circuit board, battery, microphone) as SVG. Output: img/parts/
from PIL import Image
import numpy as np, math
R='/home/claude/ixodiakosmisi/'; D=R+'img/parts/'
h=np.array(Image.open(R+'img/hero-motion/hp.webp').convert('RGBA')).astype(np.float32); H,W=h.shape[:2]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def sm(v): return np.clip(v+0.5,0,1)            # 1px soft edge
def arc(c,rx,cy=203,ry=74): return c-rx*np.sqrt(np.clip(1-((yy-cy)/ry)**2,0,1))
def side(xl):                                    # xl = x measured from the outer edge of that cup
    cup=sm(yy-139.5)*sm(172-xl)
    b1=arc(80,15); b2=arc(136,17)
    cap=cup*sm(b1-xl); ring=cup*sm(xl-b1)*sm(b2-xl); cush=cup*sm(xl-b2)
    return cup,cap,ring,cush
cupL,capL,ringL,cushL=side(xx); cupR,capR,ringR,cushR=side(W-1-xx)
band=1-np.clip(cupL+cupR,0,1)
def save(name,m):
    o=h.copy(); o[...,3]*=m; Image.fromarray(o.astype(np.uint8),'RGBA').save(D+name+'.webp',quality=92,method=6)
for n,m in (('band',band),('capL',capL),('ringL',ringL),('cushL',cushL),('capR',capR),('ringR',ringR),('cushR',cushR)): save(n,m)

# ---------- drawn internals (left-cup orientation: the face looks to the right; the right cup mirrors them) ----------
K=0.355                                          # perspective squeeze of a disc, same as the cushion ring in the logo
DEFS='''<defs>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eeff"/><stop offset=".18" stop-color="#8f9fe0"/><stop offset=".45" stop-color="#27347f"/><stop offset=".62" stop-color="#101747"/><stop offset=".82" stop-color="#5f7be6"/><stop offset="1" stop-color="#151b52"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4699"/><stop offset=".3" stop-color="#10153f"/><stop offset=".7" stop-color="#05061a"/><stop offset="1" stop-color="#232c75"/></linearGradient>
<radialGradient id="cone" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#2b3690"/><stop offset=".45" stop-color="#0c1040"/><stop offset="1" stop-color="#02030d"/></radialGradient>
<radialGradient id="dome" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#cfe0ff"/><stop offset=".25" stop-color="#5b74e6"/><stop offset=".7" stop-color="#141a5c"/><stop offset="1" stop-color="#06081f"/></radialGradient>
<linearGradient id="pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14508a"/><stop offset=".5" stop-color="#0b2a5e"/><stop offset="1" stop-color="#071637"/></linearGradient>
<linearGradient id="cell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6f7dc4"/><stop offset=".3" stop-color="#dfe6ff"/><stop offset=".55" stop-color="#8e9bd8"/><stop offset="1" stop-color="#2a357e"/></linearGradient>
<linearGradient id="copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".5" stop-color="#b8742c"/><stop offset="1" stop-color="#5a3310"/></linearGradient>
<pattern id="mesh" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#05061a"/><circle cx="1.5" cy="1.5" r=".7" fill="#39458f"/></pattern>
</defs>'''
def svg(name,body,w=120,hh=140):
    open(D+name+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {hh}">{DEFS}{body}</svg>')
def el(cx,cy,ry,fill,extra='',k=K): return f'<ellipse cx="{cx:.2f}" cy="{cy}" rx="{ry*k:.2f}" ry="{ry}" fill="{fill}" {extra}/>'
def slab(cx,cy,ry,t,fill,extra=''):               # cylinder wall between the back ellipse (left) and the face (right)
    rx=ry*K; return f'<path d="M{cx-t:.2f} {cy-ry} L{cx:.2f} {cy-ry} A{rx:.2f} {ry} 0 0 1 {cx:.2f} {cy+ry} L{cx-t:.2f} {cy+ry} A{rx:.2f} {ry} 0 0 1 {cx-t:.2f} {cy-ry}Z" fill="{fill}" {extra}/>'
cy=70
# speaker driver
cx=76; b=''
b+=slab(cx-20,cy,30,14,'url(#dark)')+el(cx-20,cy,30,'#0a0d2e','stroke="#5f7be6" stroke-width=".5"')            # magnet
b+=slab(cx-19,cy,33,3,'url(#copper)')                                                                           # voice coil
b+=slab(cx,cy,60,18,'url(#steel)','stroke="#0a0d2e" stroke-width=".4"')
for i in range(-4,5): b+=f'<rect x="{cx-15-abs(i)*0.9:.1f}" y="{cy+i*12-3.5}" width="9" height="7" rx="1.5" fill="#05061a" opacity=".8"/>'   # basket slots
b+=el(cx,cy,60,'url(#steel)','stroke="#eaf0ff" stroke-width=".6"')+el(cx,cy,54.5,'#070920')
b+=el(cx,cy,52,'#11163f','stroke="#2a357e" stroke-width="1.6"')                                                # rubber surround
b+=el(cx,cy,45,'url(#cone)')
for r,o in ((38,.5),(31,.4),(24,.3)): b+=el(cx,cy,r,'none',f'stroke="#6f8cff" stroke-width=".35" opacity="{o}"')
b+=el(cx+.6,cy,15,'url(#dome)','stroke="#9fc2ff" stroke-width=".4"')
b+=f'<path d="M{cx+11} {cy-50} A{60*K:.1f} 60 0 0 1 {cx+20.5} {cy-12}" fill="none" stroke="#fff" stroke-width="1" opacity=".55" stroke-linecap="round"/>'
svg('drv',b)
# circuit board (drawn flat in a circle of r=60, then squeezed into the same perspective)
cx=66; f=''
f+='<circle r="60" fill="url(#pcb)"/><circle r="59" fill="none" stroke="#d7b46a" stroke-width="1.2"/>'
tr=[('M-48 -8 H-20 V-30 H6','#58d5ff'),('M-44 14 H-8 V34 H22','#58d5ff'),('M10 -44 V-22 H36 V2','#7fe3ff'),('M-30 44 V26','#58d5ff'),('M30 40 V18 H46','#7fe3ff'),('M-6 -50 V-36','#58d5ff'),('M-50 -22 H-36','#d7b46a'),('M20 -8 H44','#d7b46a'),('M-22 -2 V10','#58d5ff')]
for d,c in tr: f+=f'<path d="{d}" fill="none" stroke="{c}" stroke-width="1.6" stroke-linejoin="round" opacity=".85"/>'
for x,y in ((-48,-8),(6,-30),(-44,14),(22,34),(10,-44),(36,2),(-30,44),(46,18),(-6,-50),(44,-8),(-50,-22)): f+=f'<circle cx="{x}" cy="{y}" r="2.6" fill="#f0d79a" stroke="#6b5220" stroke-width=".5"/>'
f+='<rect x="-20" y="-22" width="34" height="34" rx="2" fill="#05060f" stroke="#8f9fe0" stroke-width=".8"/>'
for i in range(6):
    f+=f'<rect x="{-17+i*5.2}" y="-26" width="2.6" height="4" fill="#cfd6f3"/><rect x="{-17+i*5.2}" y="12" width="2.6" height="4" fill="#cfd6f3"/><rect x="-24" y="{-19+i*5.2}" width="4" height="2.6" fill="#cfd6f3"/><rect x="14" y="{-19+i*5.2}" width="4" height="2.6" fill="#cfd6f3"/>'
f+='<circle cx="-13" cy="-15" r="1.6" fill="#58d5ff"/><rect x="-12" y="-4" width="18" height="2" fill="#2a357e"/><rect x="-12" y="1" width="12" height="2" fill="#2a357e"/>'
f+='<rect x="22" y="14" width="16" height="11" rx="1" fill="#0a0b18" stroke="#8f9fe0" stroke-width=".6"/><rect x="-42" y="22" width="12" height="18" rx="1" fill="#0a0b18" stroke="#8f9fe0" stroke-width=".6"/>'
for x,y in ((-34,-40),(-24,-40),(26,-30)): f+=f'<rect x="{x}" y="{y}" width="7" height="12" rx="1.5" fill="#c9862f"/><rect x="{x}" y="{y}" width="7" height="3" fill="#e8e8f5"/><rect x="{x}" y="{y+9}" width="7" height="3" fill="#e8e8f5"/>'
f+='<path d="M-12 50 h6 v-7 h6 v7 h6 v-7 h6 v7 h6" fill="none" stroke="#d7b46a" stroke-width="1.8"/>'       # antenna
f+='<circle cx="40" cy="-38" r="3.2" fill="#7fffd0"/><circle cx="40" cy="-38" r="6" fill="#7fffd0" opacity=".25"/>'
b=slab(cx,cy,60,3.5,'#0a1d45','stroke="#d7b46a" stroke-width=".4"')+f'<g transform="translate({cx} {cy}) scale({K} 1)">{f}</g>'
b+=f'<path d="M{cx+10} {cy-52} A{60*K:.1f} 60 0 0 1 {cx+21} {cy-6}" fill="none" stroke="#fff" stroke-width=".8" opacity=".3" stroke-linecap="round"/>'
svg('pcb',b)
# battery (pouch cell)
cx=66; f=''
f+='<rect x="-42" y="-46" width="84" height="96" rx="7" fill="url(#cell)" stroke="#eef2ff" stroke-width="1"/>'
f+='<rect x="-42" y="-46" width="84" height="15" rx="6" fill="#d9952f"/><rect x="-42" y="-36" width="84" height="5" fill="#b87320"/>'
f+='<rect x="-34" y="-20" width="68" height="44" rx="3" fill="#0b1035" opacity=".88"/>'
f+='<text x="0" y="-3" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="15" fill="#eaf0ff" text-anchor="middle">Li-ion</text><text x="0" y="14" font-family="Arial,Helvetica,sans-serif" font-size="10.5" fill="#9fc2ff" text-anchor="middle">3.7V 600mAh</text>'
f+='<text x="-26" y="42" font-family="Arial,sans-serif" font-weight="700" font-size="15" fill="#ff5a5a" text-anchor="middle">+</text><text x="26" y="41" font-family="Arial,sans-serif" font-weight="700" font-size="17" fill="#0b1035" text-anchor="middle">−</text>'
b=f'<g transform="translate({cx-7} {cy}) scale({K} 1)"><rect x="-42" y="-46" width="84" height="96" rx="7" fill="#1a2260"/></g>'
b+=f'<path d="M{cx-7-42*K:.1f} {cy-39} L{cx-42*K:.1f} {cy-39} L{cx-42*K:.1f} {cy+43} L{cx-7-42*K:.1f} {cy+43}Z" fill="#2a357e"/>'
b+=f'<path d="M{cx-4} {cy-46} C{cx-6} {cy-62} {cx-22} {cy-58} {cx-24} {cy-44}" fill="none" stroke="#e23b3b" stroke-width="1.6" stroke-linecap="round"/><path d="M{cx+4} {cy-46} C{cx+3} {cy-66} {cx-28} {cy-66} {cx-30} {cy-40}" fill="none" stroke="#0a0b18" stroke-width="1.6" stroke-linecap="round"/><path d="M{cx+4} {cy-46} C{cx+3} {cy-66} {cx-28} {cy-66} {cx-30} {cy-40}" fill="none" stroke="#56609c" stroke-width=".4"/>'
b+=f'<g transform="translate({cx} {cy}) scale({K} 1)">{f}</g>'
svg('bat',b)
# microphone capsule
cx=70; b=''
b+=f'<path d="M{cx-22} {cy-6} C{cx-40} {cy-10} {cx-36} {cy+34} {cx-52} {cy+40}" fill="none" stroke="#e23b3b" stroke-width="1.5" stroke-linecap="round"/><path d="M{cx-22} {cy+6} C{cx-36} {cy+6} {cx-30} {cy+44} {cx-50} {cy+50}" fill="none" stroke="#dfe6ff" stroke-width="1.5" stroke-linecap="round"/>'
b+=slab(cx-20,cy,13,5,'url(#copper)')
b+=slab(cx,cy,30,22,'url(#steel)','stroke="#0a0d2e" stroke-width=".4"')
b+=f'<path d="M{cx-11} {cy-30} v60" stroke="#0a0d2e" stroke-width=".7" opacity=".6"/>'
b+=el(cx,cy,30,'url(#steel)','stroke="#eaf0ff" stroke-width=".6"')+el(cx,cy,26,'url(#mesh)','stroke="#05061a" stroke-width="1"')
b+=el(cx,cy,26,'url(#cone)','opacity=".35"')
b+=f'<path d="M{cx+5.5} {cy-25} A{30*K:.1f} 30 0 0 1 {cx+10.3} {cy-6}" fill="none" stroke="#fff" stroke-width=".9" opacity=".6" stroke-linecap="round"/>'
svg('mic',b)
import os
print({f:os.path.getsize(D+f)//1024 for f in sorted(os.listdir(D))})
