#!/usr/bin/env python3
"""ΗΧΟΔΙΑΚΟΣΜΗΣΗ events — logo v3 'luxury' concepts (SVG, text outlined)."""
import os, sys, math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FD = '/home/claude/f2'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/logo/out3'
os.makedirs(OUT, exist_ok=True)

_c = {}
def font(name, loc=None):
    k = (name, tuple(sorted((loc or {}).items())))
    if k not in _c:
        t = TTFont(f'{FD}/{name}.ttf')
        if 'fvar' in t:
            full = {a.axisTag: a.defaultValue for a in t['fvar'].axes}
            full.update(loc or {})
            t = instantiateVariableFont(t, full)
        _c[k] = t
    return _c[k]

def glyphs(s, f):
    cmap = f.getBestCmap(); return [cmap[ord(c)] for c in s]

def text_path(s, f, size, x, y, track=0.0, anchor='middle'):
    gs = f.getGlyphSet(); sc = size / f['head'].unitsPerEm
    names = glyphs(s, f); adv = [gs[n].width for n in names]
    total = sum(adv) * sc + track * size * (len(s) - 1)
    x0 = {'middle': x - total / 2, 'start': x, 'end': x - total}[anchor]
    sp = SVGPathPen(gs); cx = x0
    for n, a in zip(names, adv):
        gs[n].draw(TransformPen(sp, (sc, 0, 0, -sc, cx, y)))
        cx += a * sc + track * size
    return sp.getCommands(), total

def arc_text(s, f, size, cx, cy, r, track, top=True):
    """Glyphs set on a circle, centred on 12 o'clock (top) or 6 o'clock (bottom), upright."""
    gs = f.getGlyphSet(); sc = size / f['head'].unitsPerEm
    names = glyphs(s, f); adv = [gs[n].width * sc for n in names]
    total = sum(adv) + track * size * (len(s) - 1)
    out = []
    pos = -total / 2
    for n, a in zip(names, adv):
        mid = pos + a / 2
        ang = mid / r  # radians along arc
        sp = SVGPathPen(gs)
        if top:
            th = -math.pi / 2 + ang
            px, py = cx + r * math.cos(th), cy + r * math.sin(th)
            rot = math.degrees(ang)
        else:
            th = math.pi / 2 - ang
            px, py = cx + r * math.cos(th), cy + r * math.sin(th)
            rot = -math.degrees(ang)
        gs[n].draw(TransformPen(sp, (sc, 0, 0, -sc, -a / 2, 0)))
        out.append(f'<path transform="translate({px:.2f} {py:.2f}) rotate({rot:.3f})" d="{sp.getCommands()}"/>')
        pos += a + track * size
    return ''.join(out)

def cap_h(f, size):
    gs = f.getGlyphSet(); bp = BoundsPen(gs); gs[glyphs('Η', f)[0]].draw(bp)
    return bp.bounds[3] * size / f['head'].unitsPerEm

SERIF = font('NotoSerifDisplay', {'wght': 430, 'wdth': 100})
SERIF_M = font('NotoSerifDisplay', {'wght': 520, 'wdth': 100})
DIDOT = font('GFSDidot')
SANS = font('Commissioner', {'wght': 380, 'slnt': 0, 'FLAR': 0, 'VOLM': 0})

GOLD = '#C9B38A'; GOLD_D = '#9C8150'
THEMES = {
    'black': dict(bg='#0E0E10', fg='#F2EEE6', ac=GOLD, sub='#B9AE98'),
    'navy':  dict(bg='#0B1630', fg='#F2EEE6', ac=GOLD, sub='#B9AE98'),
    'ivory': dict(bg='#F4F0E8', fg='#0B1630', ac=GOLD_D, sub='#7A6A4C'),
    'mono-dark':  dict(bg='#000000', fg='#FFFFFF', ac='#FFFFFF', sub='#FFFFFF'),
    'mono-light': dict(bg='#FFFFFF', fg='#000000', ac='#000000', sub='#000000'),
}

WAVE = [6, 12, 22, 34, 48, 34, 22, 12, 6]

def wave(cx, cy, col, n=WAVE, w=3.2, gap=7.2):
    s = ''; x0 = cx - (len(n) - 1) * gap / 2
    for i, h in enumerate(n):
        s += f'<rect x="{x0 + i*gap - w/2:.2f}" y="{cy - h/2:.2f}" width="{w}" height="{h}" rx="{w/2}" fill="{col}"/>'
    return s

# ---- Mark C: Didone 'Η' crowned by a headband (thick/thin contrast) ----
def mark_eta(t, x=0, y=0, s=1.0, wave_col=None):
    fg, ac = t['fg'], t['ac']
    g = f'<g transform="translate({x} {y}) scale({s})">'
    # headband: hairline arch + parallel thinner inner line
    g += f'<path d="M49 92 V84 A51 51 0 0 1 151 84 V92" fill="none" stroke="{ac}" stroke-width="3"/>'
    g += f'<path d="M57 92 V86 A43 43 0 0 1 143 86 V92" fill="none" stroke="{ac}" stroke-width="1.1"/>'
    # stems (thick) — the ear cups
    for sx in (40, 142):
        g += f'<rect x="{sx}" y="92" width="18" height="86" rx="1" fill="{fg}"/>'
        # hairline serifs top/bottom
        g += f'<rect x="{sx-8}" y="90.8" width="34" height="2.4" fill="{fg}"/>'
        g += f'<rect x="{sx-8}" y="176.8" width="34" height="2.4" fill="{fg}"/>'
    # crossbar = sound waveform
    g += wave(100, 135, wave_col or ac)
    return g + '</g>'
# visual bounds of mark_eta: x 32..168, y 33..179 -> centre (100,106)

# ---- Mark D: circular seal ----
def seal(t, cx, cy, R, with_text=True):
    fg, ac, sub = t['fg'], t['ac'], t['sub']
    g = f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{ac}" stroke-width="{R*0.012:.2f}"/>'
    g += f'<circle cx="{cx}" cy="{cy}" r="{R*0.955:.2f}" fill="none" stroke="{ac}" stroke-width="{R*0.005:.2f}"/>'
    g += f'<circle cx="{cx}" cy="{cy}" r="{R*0.66:.2f}" fill="none" stroke="{ac}" stroke-width="{R*0.005:.2f}"/>'
    if with_text:
        size = R * 0.118
        g += f'<g fill="{fg}">' + arc_text('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', SERIF, size, cx, cy, R * 0.775, 0.09, top=True) + '</g>'
        g += f'<g fill="{sub}">' + arc_text('EVENTS', SANS, size * 0.62, cx, cy + 0, R * 0.775 + size*0.62*0.75, 0.6, top=False) + '</g>'
        for sgn in (-1, 1):  # small diamonds at 3 and 9 o'clock... placed lower-side
            ang = math.radians(90 - sgn * 40)
            dx, dy = cx + R*0.81*math.cos(ang), cy + R*0.81*math.sin(ang)
            d = R * 0.022
            g += f'<path d="M{dx} {dy-d} L{dx+d} {dy} L{dx} {dy+d} L{dx-d} {dy} Z" fill="{ac}"/>'
    sc = R * 0.0058
    g += mark_eta(t, cx - 100*sc, cy - 106*sc, sc)
    return g

def svg(w, h, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}">{b}{body}</svg>'

def events_rule(t, cx, y, size, width, diamonds=True):
    d, tw = text_path('EVENTS', SANS, size, cx, y, track=0.7)
    ch = cap_h(SANS, size); ly = y - ch / 2; gap = size * 1.1
    s = f'<path d="{d}" fill="{t["sub"]}"/>'
    l = (width - tw) / 2 - gap
    for x1 in (cx - width/2, cx + tw/2 + gap):
        s += f'<rect x="{x1:.2f}" y="{ly-0.5:.2f}" width="{l:.2f}" height="1" fill="{t["ac"]}"/>'
    if diamonds:
        dd = size * 0.16
        for dx in (cx - width/2 - dd*2.2, cx + width/2 + dd*2.2):
            s += f'<path d="M{dx} {ly-dd} L{dx+dd} {ly} L{dx} {ly+dd} L{dx-dd} {ly} Z" fill="{t["ac"]}"/>'
    return s

def wordmark(t, f, size, cx, base, track=0.14):
    d, tw = text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', f, size, cx, base, track=track)
    return f'<path d="{d}" fill="{t["fg"]}"/>', tw

# ---------- lockups ----------
def C_stacked(t, bg=True, f=SERIF):
    W, H = 1100, 760
    body = mark_eta(t, W/2 - 100*1.9, 30 - 33*1.9 + 20, 1.9)
    wm, tw = wordmark(t, f, 82, W/2, 520)
    body += wm + events_rule(t, W/2, 610, 26, tw * 0.62)
    return svg(W, H, body, t['bg'] if bg else None)

def C_horizontal(t, bg=True, f=SERIF):
    H = 360; s = 1.55
    body = mark_eta(t, 60 - 32*s, H/2 - 106*s, s)
    x0 = 60 + 136*s + 70
    # divider hairline
    body += f'<rect x="{x0-36}" y="{H/2-70}" width="1" height="140" fill="{t["ac"]}" opacity=".8"/>'
    size = 66
    d, tw = text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', f, size, x0, H/2 + 12, track=0.14, anchor='start')
    body += f'<path d="{d}" fill="{t["fg"]}"/>'
    body += events_rule(t, x0 + tw/2, H/2 + 72, 22, tw * 0.7, diamonds=False)
    return svg(x0 + tw + 70, H, body, t['bg'] if bg else None)

def D_seal(t, bg=True):
    return svg(800, 800, seal(t, 400, 400, 360), t['bg'] if bg else None)

def C_mark(t, bg=True):
    s = 2.6
    return svg(500, 500, mark_eta(t, 250 - 100*s, 250 - 106*s, s), t['bg'] if bg else None)

def C_avatar(t):
    s = 2.3
    body = f'<circle cx="300" cy="300" r="300" fill="{t["bg"]}"/>'
    body += f'<circle cx="300" cy="300" r="276" fill="none" stroke="{t["ac"]}" stroke-width="2"/>'
    body += mark_eta(t, 300 - 100*s, 300 - 106*s, s)
    return svg(600, 600, body)

if __name__ == '__main__':
    files = {}
    for k, t in THEMES.items():
        files[f'C-stacked-{k}'] = C_stacked(t)
        files[f'C-stacked-didot-{k}'] = C_stacked(t, f=DIDOT)
        files[f'C-horizontal-{k}'] = C_horizontal(t)
        files[f'C-mark-{k}'] = C_mark(t)
        files[f'D-seal-{k}'] = D_seal(t)
    for k in ('black', 'navy', 'ivory'):
        files[f'C-avatar-{k}'] = C_avatar(THEMES[k])
    for k, tag in (('black', 'on-dark'), ('ivory', 'on-light')):
        t = THEMES[k]
        files[f'C-stacked-transparent-{tag}'] = C_stacked(t, bg=False)
        files[f'C-horizontal-transparent-{tag}'] = C_horizontal(t, bg=False)
        files[f'C-mark-transparent-{tag}'] = C_mark(t, bg=False)
        files[f'D-seal-transparent-{tag}'] = D_seal(t, bg=False)
    for n, s in files.items():
        open(f'{OUT}/{n}.svg', 'w').write(s)
    print(len(files), 'files ->', OUT)
