# Cuts the 4x super-resolved logo headphones (hp4.png, 1968x1184 = 4 x the 492x296 logo frame) into band / shell / ear cushion per side
# and paints the surface that is hidden while assembled (the open face of each shell). Output: img/parts/*.webp
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys, os
SRC=sys.argv[1]; D=sys.argv[2]; S=4
h=np.array(Image.open(SRC).convert('RGBA')).astype(np.float32); H,W=h.shape[:2]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); yy/=S; xx/=S          # logo units
def sm(v): return np.clip(v*S/2+0.5,0,1)
def arc(c,rx,cy=203,ry=74): return c-rx*np.sqrt(np.clip(1-((yy-cy)/ry)**2,0,1))
def side(xl):
    cup=sm(yy-139.5)*sm(172-xl); b2=arc(136,17)
    return cup, cup*sm(b2-xl), cup*sm(xl-b2)
def face(mask, flip):
    # the open face of the shell: a dark disc with a thin lit rim, drawn behind the shell where the cushion sits
    a=h[...,3]*mask; cols=np.where(a[:, :].max(0)>0)[0]
    xs=(W-1-np.arange(W)) if flip else np.arange(W); sel=(np.abs(xs/S-124)<3)
    rows=np.where(a[:,sel].max(1)>128)[0]; y0,y1=rows.min()/S,rows.max()/S; cy=(y0+y1)/2; ry=(y1-y0)/2-0.5; rx=ry*0.27; cx=132
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    X=lambda v: (W-1-v*S) if flip else v*S
    def ell(rx_,ry_,fill,dx=0):
        xa,xb=sorted((X(cx+dx-rx_),X(cx+dx+rx_))); d.ellipse((xa,(cy-ry_)*S,xb,(cy+ry_)*S),fill=fill)
    ell(rx,ry,(92,110,235,255)); ell(rx-1.1,ry-1.3,(10,8,40,255)); ell(rx-3,ry-6,(22,18,84,255),.6); ell(rx-6,ry-14,(8,6,30,255),1)
    return np.array(im.filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32), (cy,ry)
def save(name,m,under=None):
    o=h.copy(); o[...,3]*=m
    if under is not None:
        a=o[...,3:4]/255; ua=under[...,3:4]/255; oa=a+ua*(1-a)
        rgb=(o[...,:3]*a+under[...,:3]*ua*(1-a))/np.maximum(oa,1e-6); o=np.concatenate([rgb,oa*255],2)
    Image.fromarray(np.clip(o,0,255).astype(np.uint8),'RGBA').save(D+name+'.webp',quality=90,method=6)
cupL,shL,cuL=side(xx); cupR,shR,cuR=side(W/S-1/S-xx)
fL,i1=face(shL,False); fR,i2=face(shR,True); print(i1,i2)
save('band',1-np.clip(cupL+cupR,0,1)); save('shellL',shL,fL); save('shellR',shR,fR); save('cushL',cuL); save('cushR',cuR)
print({f:os.path.getsize(D+f)//1024 for f in sorted(os.listdir(D))})
