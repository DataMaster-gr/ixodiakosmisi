"""Animated version of the stacked logo with tagline, for the logo intro (Kostas 2026-12-15, idea "heartbeat draws the logo").
Writes img/brand/logo-intro.svg: the exact shapes of img/brand/logo-stacked-tagline.svg, split into parts with classes and
draw masks. The motion itself is CSS (".lgi" block in css/petrol.css); without the class "run" the SVG shows the final logo.
Run from the repo root: python3 img/brand/source/intro.py  (needs uharfbuzz, fontTools and the full fonts in /home/claude/fonts:
Manrope[wght].ttf and PoiretOne-Regular.ttf from google/fonts, OFL)."""
import re, math
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

SRC = open('img/brand/logo-stacked-tagline.svg').read()
P = re.findall(r'<path d="([^"]+)"', SRC)          # 0,1 ECG left/right · 2 band · 3 stem · 4,5 leaves · 6 name · 7 EVENTS · 8 tagline
LEAF = re.findall(r'<path d="(M0 0 C[^"]+)" fill="#3FD0C0" transform="translate\(([\d.]+) ([\d.]+)\) rotate\((-?\d+)\)"', SRC)
assert len(P) == 9 and len(LEAF) == 2

BG, IVORY, CUP, TURQ, PET2, SUN = '#041D22', '#F1FBF9', '#9FC9C6', '#3FD0C0', '#D6F5EF', '#FFC94A'

# centrelines (same numbers as the logo generator: ecg3.py / colors.py)
def ecg(x0, x1, y, peaks):
    pts = [(x0, y)]
    for px, h in peaks:
        pts += [(px-16, y), (px-10, y-h*.22), (px-5, y+h*.30), (px+2, y-h), (px+9, y+h*.62), (px+14, y-h*.18), (px+19, y)]
    return pts + [(x1, y)]
def pl(pts): return 'M' + ' L'.join(f'{x:.3f} {y:.3f}' for x, y in pts)
left = ecg(-130, 34, 122, [(-70, 26), (-22, 54)])
right = [(200-x, y) for x, y in left][::-1]            # drawn from the right cup outwards
arc = [(100+62*math.cos(math.radians(a)), 112+62*math.sin(math.radians(a))) for a in [198+i*144/96 for i in range(97)]]
sx = lambda yy: 100+3.2*math.sin(((150-yy)/36)*math.pi*4)*(1-((150-yy)/36)*.6)
stem = [(sx(150-t/160*36), 150-t/160*36) for t in range(161)]

# outlined text, one path per letter (same shaping and positions as the customer package)
F = {}
def font(file, wght=None):
    if (file, wght) not in F:
        face = hb.Face(hb.Blob.from_file_path('/home/claude/fonts/'+file)); f = hb.Font(face)
        if wght: f.set_variations({'wght': wght})
        F[(file, wght)] = (f, face.upem)
    return F[(file, wght)]
def glyphs(s, file, wght, size, ls, cx, y):
    f, upem = font(file, wght); buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(f, buf, {'kern': True, 'liga': False})
    k = size/upem; x = 0; items = []; n = len(buf.glyph_infos)
    for i, (gi, gp) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        items.append((gi.codepoint, x+gp.x_offset*k, gp.y_offset*k)); x += gp.x_advance*k+(ls*size if i < n-1 else 0)
    x0 = cx-x/2; out = []
    for gid, gx, gy in items:
        sp = SVGPathPen(None, lambda v: f'{v:.2f}'); f.draw_glyph_with_pen(gid, TransformPen(sp, (k, 0, 0, -k, x0+gx, y-gy))); out.append(sp.getCommands())
    return out
FS = 47.44; base = 223.5+.72*FS; es = 17.25; eb = base+27+.72*es; ts = 31; tb = eb+30+.75*ts
name = glyphs('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', 'Manrope[wght].ttf', 700, FS, .07, 230, base)

# timeline, seconds (the light runs left to right: left line, left cup, headband, right cup, right line; the daisy grows meanwhile)
T = dict(l=(0, .85), cupL=.8, band=(.85, .6), cupR=1.42, r=(1.45, .85), stem=(1.15, .5), leaves=1.55, pet=1.75, ctr=2.2, name=2.3, ev=2.95, tag=3.25)
def draw(mid, pts, w, t): return f'<mask id="{mid}" maskUnits="userSpaceOnUse" x="-200" y="0" width="700" height="260"><path class="lgi-d" style="--t:{t[0]}s;--d:{t[1]}s" d="{pl(pts)}" pathLength="1" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/></mask>'
def pop(tx, ty, inner, t, cls='lgi-p', rot=0): return f'<g transform="translate({tx} {ty}){f" rotate({rot})" if rot else ""}"><g class="{cls}" style="--t:{t}s">{inner}</g></g>'

s = [f'<svg class="lgi" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 476 326.8" width="476" height="327" role="img" aria-label="ΗΧΟΔΙΑΚΟΣΜΗΣΗ events. Styled to wow, tuned to move">',
     '<defs>', draw('lgi-ml', left, 7, T['l']), draw('lgi-mr', right, 7, T['r']), draw('lgi-mb', arc, 13, T['band']), '</defs>',
     '<g transform="translate(8 -38)"><g transform="translate(130 0)">',
     f'<path mask="url(#lgi-ml)" d="{P[0]}" fill="{IVORY}" fill-rule="evenodd"/><path mask="url(#lgi-mr)" d="{P[1]}" fill="{IVORY}" fill-rule="evenodd"/>',
     f'<path mask="url(#lgi-mb)" d="{P[2]}" fill="{IVORY}"/>']
for x, ix, t in ((30, 44, T['cupL']), (150, 150, T['cupR'])):
    s.append(pop(x+10, 122, f'<rect x="-10" y="-24" width="20" height="48" rx="9" fill="{CUP}"/><rect x="{ix-x-10}" y="-18" width="6" height="36" rx="3" fill="{IVORY}"/>', t, 'lgi-y'))
s.append('<g transform="translate(100 124) scale(1.3) translate(-100 -124)">')
s.append(f'<defs>{draw("lgi-ms", stem, 6, T["stem"])}</defs><path mask="url(#lgi-ms)" d="{P[3]}" fill="{TURQ}" fill-rule="evenodd"/>')
for k, (d, tx, ty, rot) in enumerate(LEAF): s.append(pop(tx, ty, f'<path d="{d}" fill="{TURQ}"/>', T['leaves']+k*.12, 'lgi-p', rot))
for k in range(12): s.append(pop(100, 98, f'<ellipse cx="0" cy="-14.5" rx="4.3" ry="9.5" fill="{IVORY if k % 2 == 0 else PET2}"/>', round(T['pet']+k*.035, 3), 'lgi-p', k*30))
s.append(pop(100, 98, f'<circle r="8" fill="{BG}"/><circle r="6" fill="{SUN}"/>', T['ctr'], 'lgi-c'))
s.append('</g></g>')
s.append('<g fill="' + IVORY + '">' + ''.join(f'<path class="lgi-ch" style="--t:{T["name"]+i*.045:.3f}s" d="{d}"/>' for i, d in enumerate(name)) + '</g>')
s.append(f'<g transform="translate(230 {eb:.2f})"><g class="lgi-ev" style="--t:{T["ev"]}s"><path transform="translate(-230 {-eb:.2f})" d="{P[7]}" fill="{TURQ}"/></g></g>')
s.append(f'<path class="lgi-tg" style="--t:{T["tag"]}s" d="{P[8]}" fill="{IVORY}"/>')
s.append('</g></svg>')
open('img/brand/logo-intro.svg', 'w').write(''.join(s))
print('ok', sum(map(len, s)))
