#!/usr/bin/env python3
"""ΗΧΟΔΙΑΚΟΣΜΗΣΗ events — logo redesign generator (SVG, text outlined)."""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FD = '/home/claude/f2'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/logo/out'
os.makedirs(OUT, exist_ok=True)

_cache = {}
def font(name, wght):
    k = (name, wght)
    if k not in _cache:
        t = TTFont(f'{FD}/{name}.ttf')
        loc = {'wght': wght}
        if name == 'Commissioner':
            loc.update({'slnt': 0, 'FLAR': 0, 'VOLM': 0})
        _cache[k] = instantiateVariableFont(t, loc)
    return _cache[k]

def text_path(s, name, wght, size, x, y, track=0.0, anchor='middle'):
    """Return (svg path d, width). y = baseline. track in em."""
    f = font(name, wght)
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    sc = size / upm
    names = [cmap[ord(c)] for c in s]
    adv = [gs[n].width for n in names]
    total = sum(adv) * sc + track * size * (len(s) - 1)
    x0 = {'middle': x - total / 2, 'start': x, 'end': x - total}[anchor]
    sp = SVGPathPen(gs)
    cx = x0
    for n, a in zip(names, adv):
        tp = TransformPen(sp, (sc, 0, 0, -sc, cx, y))
        gs[n].draw(tp)
        cx += a * sc + track * size
    return sp.getCommands(), total

def cap_height(name, wght, size):
    f = font(name, wght); gs = f.getGlyphSet(); bp = BoundsPen(gs)
    gs[f.getBestCmap()[ord('Η')]].draw(bp)
    return bp.bounds[3] * size / f['head'].unitsPerEm

# ---------------- palette ----------------
NAVY = '#0B1630'; INK = '#111214'; ROYAL = '#3D63E6'; ROYAL_L = '#7F9BFF'
IVORY = '#F3F1EC'; PAPER = '#F6F4EF'; STEEL = '#9AA6BF'

THEMES = {
    'navy':  dict(bg=NAVY,  fg=IVORY, ac=ROYAL_L, sub=STEEL),
    'black': dict(bg=INK,   fg=IVORY, ac=ROYAL_L, sub='#8D93A0'),
    'light': dict(bg=PAPER, fg=NAVY,  ac=ROYAL,   sub='#5B6680'),
    'mono-dark':  dict(bg=INK,   fg='#FFFFFF', ac='#FFFFFF', sub='#FFFFFF'),
    'mono-light': dict(bg='#FFFFFF', fg='#000000', ac='#000000', sub='#000000'),
}

# ---------------- marks (200x200 box) ----------------
def mark_eta(t, x=0, y=0, s=1.0):
    """Concept A: headphones form a Greek capital Η; the crossbar is a sound pulse."""
    fg, ac = t['fg'], t['ac']
    g = f'<g transform="translate({x} {y}) scale({s})">'
    # headband: semicircle, centre (100,104) r 64, stroke 13
    g += f'<path d="M36 112 V104 A64 64 0 0 1 164 104 V112" fill="none" stroke="{fg}" stroke-width="13" stroke-linecap="butt"/>'
    # cups (stems of the Η)
    for cx in (22, 150):
        g += f'<rect x="{cx}" y="98" width="28" height="78" rx="11" fill="{fg}"/>'
    # inner cushions (thin step toward centre)
    g += f'<rect x="52" y="108" width="7" height="58" rx="3.5" fill="{fg}"/>'
    g += f'<rect x="141" y="108" width="7" height="58" rx="3.5" fill="{fg}"/>'
    # pulse crossbar
    g += (f'<path d="M56 137 H79 L86 124 L95 157 L105 111 L113 146 L119 137 H144" fill="none" '
          f'stroke="{ac}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')
    return g + '</g>'

def mark_o(t, x, y, h):
    """Concept B glyph: headphones drawn as the letter Ο, height h (cap height), centred at x."""
    fg, ac = t['fg'], t['ac']
    s = h / 100.0
    w = 92 * s
    g = f'<g transform="translate({x - w/2} {y - h}) scale({s})">'
    sw = 13
    g += f'<path d="M{sw/2} 62 V46 A39.5 39.5 0 0 1 {92-sw/2} 46 V62" fill="none" stroke="{fg}" stroke-width="{sw}"/>'
    g += f'<rect x="0" y="50" width="22" height="50" rx="8" fill="{fg}"/>'
    g += f'<rect x="70" y="50" width="22" height="50" rx="8" fill="{fg}"/>'
    g += f'<path d="M30 76 L36 66 L46 92 L54 58 L61 80" fill="none" stroke="{ac}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'
    return g + '</g>', w

def svg(w, h, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'{b}{body}</svg>')

WM = ('Commissioner', 640)   # wordmark
SUB = ('Commissioner', 420)  # EVENTS

def events_line(t, cx, y, size, width):
    d, tw = text_path('EVENTS', *SUB, size, cx, y, track=0.62)
    ch = cap_height(*SUB, size)
    gap = size * 0.9
    ly = y - ch / 2
    l = (width - tw) / 2 - gap
    s = f'<path d="{d}" fill="{t["sub"]}"/>'
    if l > 10:
        s += f'<rect x="{cx - width/2}" y="{ly-0.75}" width="{l}" height="1.5" fill="{t["sub"]}" opacity=".55"/>'
        s += f'<rect x="{cx + tw/2 + gap}" y="{ly-0.75}" width="{l}" height="1.5" fill="{t["sub"]}" opacity=".55"/>'
    return s

# ---------- Concept A lockups ----------
def A_horizontal(t, bg=True):
    W, H = 1200, 400
    body = mark_eta(t, 70, 60, 1.4)
    size = 76
    d, tw = text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', *WM, size, 400, 212, track=0.075, anchor='start')
    body += f'<path d="{d}" fill="{t["fg"]}"/>'
    body += events_line(t, 400 + tw / 2, 288, 30, tw)
    W = int(400 + tw + 80)
    return svg(W, H, body, t['bg'] if bg else None)

def A_stacked(t, bg=True):
    W, H = 1000, 640
    body = mark_eta(t, 500 - 150, 10, 1.5)
    size = 74
    d, tw = text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', *WM, size, 500, 400 + 60, track=0.075)
    body += f'<path d="{d}" fill="{t["fg"]}"/>'
    body += events_line(t, 500, 535, 30, tw)
    return svg(W, H, body, t['bg'] if bg else None)

def A_mark(t, bg=True, pad=0):
    return svg(300, 300, mark_eta(t, 15, 4, 1.35), t['bg'] if bg else None)

def A_avatar(t):
    # round social avatar
    body = f'<circle cx="300" cy="300" r="300" fill="{t["bg"]}"/>' + mark_eta(t, 300 - 100*2.3, 300 - 108*2.3, 2.3)
    return svg(600, 600, body)

# ---------- Concept B lockups ----------
def B_word(t, bg=True):
    size = 120
    s1 = 'ΗΧ'; s3 = 'ΔΙΑΚΟΣΜΗΣΗ'
    track = 0.06
    ch = cap_height(*WM, size)
    base = 250
    x = 80
    d1, w1 = text_path(s1, *WM, size, x, base, track=track, anchor='start')
    x += w1 + track * size
    og, ow = mark_o(t, x + ch * 0.46, base, ch * 1.0)
    x += ow + track * size
    d3, w3 = text_path(s3, *WM, size, x, base, track=track, anchor='start')
    total = x + w3 - 80
    body = f'<path d="{d1}" fill="{t["fg"]}"/>{og}<path d="{d3}" fill="{t["fg"]}"/>'
    body += events_line(t, 80 + total / 2, base + 92, 34, total)
    W = int(total + 160)
    return svg(W, 420, body, t['bg'] if bg else None)

def B_mark(t, bg=True):
    og, _ = mark_o(t, 150, 230, 160)
    return svg(300, 300, og, t['bg'] if bg else None)

if __name__ == '__main__':
    files = {}
    for k, t in THEMES.items():
        files[f'A-horizontal-{k}'] = A_horizontal(t)
        files[f'A-stacked-{k}'] = A_stacked(t)
        files[f'A-mark-{k}'] = A_mark(t)
        files[f'B-wordmark-{k}'] = B_word(t)
        files[f'B-mark-{k}'] = B_mark(t)
    files['A-avatar-navy'] = A_avatar(THEMES['navy'])
    files['A-avatar-black'] = A_avatar(THEMES['black'])
    for n, s in files.items():
        open(f'{OUT}/{n}.svg', 'w').write(s)
    print(len(files), 'files ->', OUT)
