import sys, os, math
sys.argv=[sys.argv[0]]
sys.path.insert(0,'/home/claude/logo')
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import gen4 as G
from gen2 import text_path, font, cap_h
from shapely import affinity
OUT='/home/claude/logo/out5'; os.makedirs(OUT,exist_ok=True)
SANS_B=font('Manrope',{'wght':700}); SANS_L=font('Manrope',{'wght':500})

def fit_pair(geoms, size=200, pad=10):
    from shapely.ops import unary_union
    u=unary_union(geoms); minx,miny,maxx,maxy=u.bounds
    s=(size-2*pad)/max(maxx-minx,maxy-miny)
    out=[]
    for g in geoms:
        g=affinity.scale(g,s,s,origin=(0,0)); out.append(g)
    u=unary_union(out); minx,miny,maxx,maxy=u.bounds
    return [affinity.translate(g,size/2-(minx+maxx)/2,size/2-(miny+maxy)/2) for g in out]

MARKS = {
 'swoosh': lambda: list(G.mG_parts()),
 'stencil': lambda: [G.mC()],
 'perspective': lambda: [G.mF()],
}
THEMES={
 'black': dict(bg='#0E0E10', fg='#F4F2EE', ac='#F4F2EE', sub='#9A9EA8'),
 'black-blue': dict(bg='#0E0E10', fg='#F4F2EE', ac='#4C7DFF', sub='#9A9EA8'),
 'navy': dict(bg='#0B1630', fg='#F4F2EE', ac='#F4F2EE', sub='#9AA6BF'),
 'white': dict(bg='#FFFFFF', fg='#0B1630', ac='#0B1630', sub='#5B6680'),
 'white-blue': dict(bg='#FFFFFF', fg='#0B1630', ac='#2F5BEA', sub='#5B6680'),
}
def mark_svg(name,t,x,y,size):
    parts=fit_pair(MARKS[name](),200,0)
    cols=[t['fg'],t['ac']]
    body=''.join(f'<path d="{G.to_d(p)}" fill="{cols[min(i,1)]}" fill-rule="evenodd"/>' for i,p in enumerate(parts))
    return f'<g transform="translate({x} {y}) scale({size/200})">{body}</g>'

def svg(w,h,body,bg=None):
    b=f'<rect width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}">{b}{body}</svg>'

def horizontal(name,t,bg=True):
    H=320; ms=200
    body=mark_svg(name,t,60,(H-ms)/2,ms)
    x0=60+ms+56; size=64
    d,tw=text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ',SANS_B,size,x0,H/2+8,track=0.04,anchor='start')
    body+=f'<path d="{d}" fill="{t["fg"]}"/>'
    d2,_=text_path('EVENTS',SANS_L,24,x0+3,H/2+58,track=0.62,anchor='start')
    body+=f'<path d="{d2}" fill="{t["sub"]}"/>'
    return svg(x0+tw+70,H,body,t['bg'] if bg else None)

def stacked(name,t,bg=True):
    W,H=1000,760; ms=300
    body=mark_svg(name,t,(W-ms)/2,70,ms)
    d,tw=text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ',SANS_B,74,W/2,520,track=0.04)
    body+=f'<path d="{d}" fill="{t["fg"]}"/>'
    d2,_=text_path('EVENTS',SANS_L,28,W/2,590,track=0.62)
    body+=f'<path d="{d2}" fill="{t["sub"]}"/>'
    return svg(W,H,body,t['bg'] if bg else None)

def mark_only(name,t,bg=True):
    return svg(600,600,mark_svg(name,t,90,90,420),t['bg'] if bg else None)

def avatar(name,t):
    return svg(600,600,f'<circle cx="300" cy="300" r="300" fill="{t["bg"]}"/>'+mark_svg(name,t,150,150,300))

if __name__=='__main__':
    n=0
    for m in MARKS:
        for k,t in THEMES.items():
            for fn,tag in ((horizontal,'horizontal'),(stacked,'stacked'),(mark_only,'mark')):
                open(f'{OUT}/{m}-{tag}-{k}.svg','w').write(fn(m,t)); n+=1
            open(f'{OUT}/{m}-avatar-{k}.svg','w').write(avatar(m,t)); n+=1
        for k,tag in (('black','on-dark'),('white','on-light')):
            t=THEMES[k]
            for fn,ty in ((horizontal,'horizontal'),(stacked,'stacked'),(mark_only,'mark')):
                open(f'{OUT}/{m}-{ty}-transparent-{tag}.svg','w').write(fn(m,t,bg=False)); n+=1
    print(n)
