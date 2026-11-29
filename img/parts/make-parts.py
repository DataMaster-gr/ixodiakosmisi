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
for n,m in (('shellL',capL+ringL),('shellR',capR+ringR),('band',band),('cushL',cushL),('cushR',cushR)): save(n,m)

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
import os
print({f:os.path.getsize(D+f)//1024 for f in sorted(os.listdir(D))})
