#!/usr/bin/env python3
"""Generate the ΗΧΟΔΙΑΚΟΣΜΗΣΗ EVENTS vector logo (layered SVG).

Coordinates are in the pixel space of the original 1536x1024 banner, so the
SVG can be overlaid 1:1 on the raster for comparison. Output variants:
  --frame full     viewBox = whole banner (for overlay checks)
  --frame logo     viewBox cropped to the logo
  --bg / --no-bg   purple textured-look background or transparent
"""
import argparse, math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
FONTDIR = os.path.join(HERE, 'fonts')
CX = 770.0  # symmetry axis of the headset


# ---------------------------------------------------------------- helpers
def f(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def catmull(points, tension=0.5):
    """Smooth path through points (Catmull-Rom -> cubic Bezier)."""
    p = points
    d = 'M%s,%s' % (f(p[0][0]), f(p[0][1]))
    for i in range(len(p) - 1):
        p0 = p[i - 1] if i > 0 else p[i]
        p1, p2 = p[i], p[i + 1]
        p3 = p[i + 2] if i + 2 < len(p) else p2
        t = tension / 3.0 * 2
        c1 = (p1[0] + (p2[0] - p0[0]) * t / 2, p1[1] + (p2[1] - p0[1]) * t / 2)
        c2 = (p2[0] - (p3[0] - p1[0]) * t / 2, p2[1] - (p3[1] - p1[1]) * t / 2)
        d += ' C%s,%s %s,%s %s,%s' % tuple(map(f, (*c1, *c2, *p2)))
    return d


def ell_pt(cx, cy, rx, ry, y, side=-1):
    """x on ellipse at height y (side -1 = left, +1 = right)."""
    k = max(0.0, 1 - ((y - cy) / ry) ** 2)
    return cx + side * rx * math.sqrt(k)


def text_path(txt, font_files, cap_h, x0, x1, baseline, runs=None, sx=None):
    """Outline text so the logo never depends on an installed font.
    Scales to the requested cap height and tracks letters to span x0..x1."""
    fonts = [TTFont(p) for p in font_files]
    upm = fonts[0]['head'].unitsPerEm
    caph = fonts[0]['OS/2'].sCapHeight or 0.7 * upm
    s = cap_h / caph
    glyphs = []
    for ch in txt:
        for ft in fonts:
            cmap = ft.getBestCmap()
            if ord(ch) in cmap:
                gn = cmap[ord(ch)]
                gs = ft.getGlyphSet()
                # ink bounds of the glyph for tight tracking
                from fontTools.pens.boundsPen import BoundsPen
                bp = BoundsPen(gs)
                gs[gn].draw(bp)
                glyphs.append((ft, gs, gn, bp.bounds))
                break
        else:
            raise SystemExit('missing glyph %r' % ch)
    out = []
    if runs:
        # common horizontal stretch so letter widths match the original,
        # each glyph centred on its measured position
        if sx is None:
            rs = sorted((r[1] - r[0]) / ((b[2] - b[0]) * s) for (_, _, _, b), r in zip(glyphs, runs)
                        if (b[2] - b[0]) * s > 8)
            sx = rs[len(rs) // 2]
        for (ft, gs, gn, b), r in zip(glyphs, runs):
            c = (r[0] + r[1]) / 2.0
            w = (b[2] - b[0]) * s * sx
            pen = SVGPathPen(gs)
            tp = TransformPen(pen, (s * sx, 0, 0, -s, c - w / 2 - b[0] * s * sx, baseline))
            gs[gn].draw(tp)
            out.append(pen.getCommands())
        return ' '.join(out)
    inkw = sum((b[2] - b[0]) * s for _, _, _, b in glyphs)
    gap = (x1 - x0 - inkw) / (len(glyphs) - 1)
    x = x0
    for ft, gs, gn, b in glyphs:
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (s, 0, 0, -s, x - b[0] * s, baseline))
        gs[gn].draw(tp)
        out.append(pen.getCommands())
        x += (b[2] - b[0]) * s + gap
    return ' '.join(out)


# ---------------------------------------------------------------- waves
WAVE_L = [(330, 402.5), (340, 402.5), (350, 403.5), (362.5, 396), (372.5, 416),
          (387.5, 361), (403.5, 440), (418.5, 290), (443.5, 472.5), (458.5, 351),
          (472.5, 414), (485, 392.5), (493, 402), (505, 401.5), (540, 400),
          (575, 394), (600, 388)]
WAVE_R = [(940, 388), (965, 395), (1000, 400.5), (1035, 401.5), (1052.5, 396),
          (1062.5, 416), (1077.5, 361), (1093.5, 446), (1112.5, 291), (1135, 469),
          (1153.5, 355), (1168.5, 418.5), (1181, 391), (1190, 401.5), (1205, 402),
          (1260, 402), (1290, 402)]
# small oscilloscope wave inside the headset (polyline: sharp corners)
WAVE_IN = [(690, 385), (705, 385), (705.8, 375), (712.5, 390), (716.7, 384),
           (725.8, 384), (732.5, 360.8), (740, 395.8), (746.7, 375), (750.8, 383.3),
           (754.2, 381.7), (756.7, 386.7), (766.3, 332.5), (777.8, 401.7),
           (783.3, 358.3), (790, 386.7), (795, 371.7), (803, 390), (809.2, 359.2),
           (817, 391.7), (820, 390), (825.8, 375.8), (831.3, 386.3), (850, 385.8)]

# measured ink extents of each letter in the original
NAME_RUNS = [(559, 581.5), (592, 616.5), (626, 653.5), (666, 686.5), (700, 704.5), (718, 737.5),
             (752, 772.5), (781, 809.5), (820, 839.5), (852, 880.5), (894, 916.5), (927, 946.5), (958, 980.5)]
EVENTS_RUNS = [(719, 728.5), (735, 749.5), (756, 766.5), (775, 788.5), (796, 808.5), (815, 826.5)]

# bokeh / sparks (x, y, r, kind) kind: o=orange, b=blue, w=white
SPARKS = [(196, 401, 3.2, 'o'), (250, 400, 2.6, 'o'), (288, 404, 2.2, 'o'), (334, 400, 2.6, 'w'),
          (507, 415, 2.8, 'o'), (545, 392, 2.4, 'o'), (585, 383, 2.0, 'w'),
          (990, 391, 2.6, 'o'), (1018, 401, 2.4, 'o'), (1030, 415, 2.6, 'o'),
          (1259, 400, 3.0, 'o'), (1290, 401, 3.2, 'o'),
          (213, 397, 1.4, 'b'), (230, 390, 1.2, 'b'), (275, 388, 1.6, 'b'), (304, 425, 1.5, 'b'),
          (318, 382, 1.3, 'b'), (330, 434, 1.6, 'b'), (365, 345, 1.3, 'b'), (402, 396, 1.8, 'b'),
          (425, 445, 1.4, 'b'), (470, 362, 1.4, 'b'), (500, 350, 1.6, 'b'), (520, 370, 2.0, 'b'),
          (533, 345, 1.4, 'b'), (548, 412, 1.6, 'b'), (560, 362, 1.8, 'b'), (566, 330, 1.3, 'b'),
          (578, 402, 1.5, 'b'), (590, 360, 1.2, 'b'), (523, 395, 1.2, 'b'), (455, 425, 1.2, 'b'),
          (952, 360, 1.4, 'b'), (962, 330, 1.2, 'b'), (975, 372, 1.8, 'b'), (985, 410, 1.5, 'b'),
          (998, 350, 1.4, 'b'), (1006, 380, 1.8, 'b'), (1012, 428, 1.3, 'b'), (1040, 360, 1.5, 'b'),
          (1048, 432, 1.4, 'b'), (1070, 445, 1.3, 'b'), (1100, 340, 1.2, 'b'), (1125, 400, 1.5, 'b'),
          (1148, 440, 1.4, 'b'), (1175, 370, 1.4, 'b'), (1198, 418, 1.6, 'b'), (1222, 392, 1.4, 'b'),
          (1230, 410, 1.2, 'b'), (1320, 368, 1.6, 'b'), (1270, 380, 1.2, 'b'), (1160, 455, 1.3, 'b')]


# ---------------------------------------------------------------- headset
def headset_left():
    """Left half of the headset (the right half is a mirror)."""
    out = []
    # --- ear cup: back cap
    out.append('<g id="cup-back">'
               # small glowing end cap
               '<path d="M607,357 C597,362 591,375 591,387 C591,399 597,412 607,417 C611,400 611,374 607,357 Z" fill="url(#gCapDome)" filter="url(#fGlowS)"/>'
               # outer shell ring
               '<path d="M609,343 C617,339 626,337 634,337 L640,442 C630,442 620,439 613,434 C597,413 596,364 609,343 Z" fill="url(#gShell)"/>'
               '<path d="M609,343 C596,364 597,413 613,434" fill="none" stroke="url(#gRimCyan)" stroke-width="1.6" opacity=".9"/>'
               '<path d="M614,347 C606,368 606,410 617,430" fill="none" stroke="#d9dcff" stroke-width="1" opacity=".55"/>'
               '<path d="M628,339 C620,366 620,414 632,441" fill="none" stroke="#06062a" stroke-width="3"/>'
               '</g>')
    # --- ear cup: body (cylinder band)
    body = ('M636,335 C646,332 655,333 661,335 '          # top edge
            'C667,360 668,415 674,444 '                     # right edge (curving out)
            'C662,447 650,446 640,443 '                     # bottom edge
            'C626,420 623,365 636,335 Z')                   # left edge (convex)
    out.append('<g id="cup-body">'
               '<path d="%s" fill="url(#gBody)"/>' % body +
               '<path d="%s" fill="url(#gBodyShade)"/>' % body +
               '<path d="M636,341 C643,340 648,341 650,342 C650,370 651,400 653,432 C648,436 643,436 640,435 '
               'C632,410 631,370 636,341 Z" fill="url(#gBodyHi)"/>' +
               # chrome inner border near the left edge
               '<path d="M637,339 C628,366 628,416 641,440" fill="none" stroke="#f3f0ff" stroke-width="1.6" opacity=".9"/>'
               # cyan right edge
               '<path d="M660,337 C666,362 667,415 672,442" fill="none" stroke="#3fd2ff" stroke-width="1.6" opacity=".8"/>'
               # bottom cyan rim
               '<path d="M638,443 C650,447 662,447 674,444" fill="none" stroke="#2aa8ff" stroke-width="2" filter="url(#fGlowS)"/>'
               '</g>')
    # --- cushion side wall: the leather ring that joins the shell rim to the cushion face
    wall = 'M660,335 L684,334 A20.5,53 0 0 0 684,440 L674,444 C668,415 667,360 660,335 Z'
    out.append('<g id="cup-wall">'
               '<path d="%s" fill="url(#gWall)"/>' % wall +
               '<path d="%s" fill="url(#gWallV)"/>' % wall +
               ''.join('<path d="M%s,%s C%s,%s %s,%s %s,%s" fill="none" stroke="#5a58d8" stroke-width=".7" opacity=".35"/>' % (
                   x, 338, x + 5, 365, x + 6, 412, x + 9, 441) for x in (664, 668, 672, 676)) +
               '<path d="M661,335.5 L681,335" stroke="#b9b4ff" stroke-width="1.2" opacity=".7"/>'
               '</g>')
    # --- cushion / speaker opening
    out.append('<g id="cup-cushion">'
               '<ellipse cx="684" cy="387" rx="20.5" ry="53" fill="url(#gChromeRing)"/>'
               '<ellipse cx="684" cy="387" rx="20.5" ry="53" fill="url(#gChromeRingH)"/>'
               # soft padding: inner rounded lip
               '<ellipse cx="686" cy="387.5" rx="16.5" ry="49" fill="none" stroke="#2a238e" stroke-width="1.8" opacity=".55"/>'
               # opening, offset away from the viewer -> donut has depth
               '<ellipse cx="688.5" cy="388" rx="12.5" ry="44.5" fill="url(#gHoleWall)"/>'
               '<ellipse cx="691.5" cy="388.5" rx="9" ry="40" fill="url(#gHole)"/>'
               '<ellipse cx="688.5" cy="388" rx="12.5" ry="44.5" fill="none" stroke="#58d8ff" stroke-width=".9" opacity=".9"/>'
               '<path d="M671,350 C667,370 667,404 671,424" fill="none" stroke="#c48dff" stroke-width="1" opacity=".5"/>'
               '</g>')
    return '\n'.join(out)


def headband():
    cy = 348
    o_rx, o_ry = 134, 118     # outer edge
    c_rx, c_ry = 126, 110     # inner edge of chrome strip
    i_rx, i_ry, i_dy = 126, 110, 28   # far edge of the underside = chrome edge shifted down (perspective)
    yb = 318                  # band ends at slider
    xo = ell_pt(CX, cy, o_rx, o_ry, yb)
    xi = ell_pt(CX, cy + i_dy, i_rx, i_ry, yb)
    xc = ell_pt(CX, cy, c_rx, c_ry, yb)
    shell = ('M%s,%s A%s,%s 0 0 1 %s,%s L%s,%s A%s,%s 0 0 0 %s,%s Z' %
             tuple(map(f, (xo, yb, o_rx, o_ry, 2 * CX - xo, yb, 2 * CX - xi, yb, i_rx, i_ry, xi, yb))))
    chrome = ('M%s,%s A%s,%s 0 0 1 %s,%s L%s,%s A%s,%s 0 0 0 %s,%s Z' %
              tuple(map(f, (xo, yb, o_rx, o_ry, 2 * CX - xo, yb, 2 * CX - xc, yb, c_rx, c_ry, xc, yb))))
    # dark cushion between chrome strip and cyan line, ending at the adjusters (y=300)
    ya = 300
    x1 = ell_pt(CX, cy, c_rx - 1, c_ry - 1, ya)
    x2 = ell_pt(CX, cy + i_dy, i_rx, i_ry, ya)
    cushion = ('M%s,%s A%s,%s 0 0 1 %s,%s L%s,%s A%s,%s 0 0 0 %s,%s Z' %
               tuple(map(f, (x1, ya - 2, c_rx - 1, c_ry - 1, 2 * CX - x1, ya - 2,
                             2 * CX - x2, ya, i_rx, i_ry, x2, ya))))
    inner_line = 'M%s,%s A%s,%s 0 0 1 %s,%s' % tuple(map(f, (x2, ya, i_rx, i_ry, 2 * CX - x2, ya)))
    hl = 'M%s,%s A%s,%s 0 0 1 %s,%s' % tuple(map(f, (ell_pt(CX, cy, 130, 114, 312), 312, 130, 114,
                                                     2 * CX - ell_pt(CX, cy, 130, 114, 312), 312)))
    s = ['<g id="headband">',
         '<path d="%s" fill="url(#gBandShell)"/>' % shell,
         '<path d="%s" fill="url(#gBandChrome)"/>' % chrome,
         '<path d="%s" fill="none" stroke="#fbf8ff" stroke-width="2.4" stroke-linecap="round" opacity=".95"/>' % hl,
         '<path d="%s" fill="url(#gBandCushion)"/>' % cushion,
         '<path d="%s" fill="none" stroke="#45d4ff" stroke-width="1.8" filter="url(#fGlowS)"/>' % inner_line,
         '<path d="%s" fill="none" stroke="#9a7cff" stroke-width="1" opacity=".55"/>' % (
             'M%s,%s A%s,%s 0 0 1 %s,%s' % tuple(map(f, (xo + 1, yb, o_rx - .5, o_ry - .5, 2 * CX - xo - 1, yb)))),
         '</g>']
    # adjuster blocks + slider (left; mirrored for right)
    adj = ('<g id="slider">'
           '<path d="M%s,296 L%s,300 L%s,318 L%s,318 Z" fill="url(#gAdjust)"/>' % tuple(map(f, (
               ell_pt(CX, cy, c_rx, c_ry, 296), x2, xi, xc))) +
           '<path d="M634,318 Q634,315 637,315 L661,315 Q664,315 664,318 L665,330 Q665,333 662,333 L636,333 Q633,333 633,330 Z" fill="url(#gSlider)"/>'
           '<path d="M637,316.5 L660,316.5" stroke="#d8f4ff" stroke-width="1.2" opacity=".85"/>'
           '<path d="M635,331.5 L663,331.5" stroke="#5fd8ff" stroke-width="1" opacity=".8"/>'
           '</g>')
    return '\n'.join(s), adj


# ---------------------------------------------------------------- defs
DEFS = '''
<defs>
  <!-- background -->
  <radialGradient id="gBg" cx="770" cy="430" r="900" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#230c64"/><stop offset=".3" stop-color="#180846"/><stop offset=".65" stop-color="#140638"/><stop offset="1" stop-color="#08030f"/>
  </radialGradient>
  <radialGradient id="gHalo" cx="770" cy="372" r="150" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#0a0a3a"/><stop offset=".6" stop-color="#08072e" stop-opacity=".97"/>
    <stop offset=".8" stop-color="#0c0a3c" stop-opacity=".6"/><stop offset="1" stop-color="#0c0a3c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gHaloMark" cx="770" cy="368" r="100" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#14146a"/><stop offset=".7" stop-color="#0a0a3a"/><stop offset=".97" stop-color="#070726"/><stop offset="1" stop-color="#070726" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gLow" cx="770" cy="500" r="190" gradientUnits="userSpaceOnUse" gradientTransform="translate(770 500) scale(1.6 .55) translate(-770 -500)">
    <stop offset="0" stop-color="#2f3fe0" stop-opacity=".9"/><stop offset=".5" stop-color="#2430b8" stop-opacity=".45"/><stop offset="1" stop-color="#2430b8" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gCore" cx="770" cy="378" r="60" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#3438d6" stop-opacity=".55"/><stop offset="1" stop-color="#3438d6" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gFlare" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#7fd0ff" stop-opacity=".8"/>
    <stop offset="1" stop-color="#1e5bff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gSparkO"><stop offset="0" stop-color="#fff6e0"/><stop offset=".35" stop-color="#ffb35c" stop-opacity=".9"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
  <radialGradient id="gSparkB"><stop offset="0" stop-color="#e6f2ff"/><stop offset=".4" stop-color="#5a8cff" stop-opacity=".8"/><stop offset="1" stop-color="#2f4dff" stop-opacity="0"/></radialGradient>
  <radialGradient id="gSparkW"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c8e4ff" stop-opacity=".8"/><stop offset="1" stop-color="#7fb6ff" stop-opacity="0"/></radialGradient>

  <!-- headband -->
  <linearGradient id="gBandShell" x1="0" y1="230" x2="0" y2="320" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#3a3aa8"/><stop offset="1" stop-color="#1c1c78"/>
  </linearGradient>
  <linearGradient id="gBandChrome" x1="636" y1="0" x2="904" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#8f8cf0"/><stop offset=".12" stop-color="#c9b8ff"/><stop offset=".22" stop-color="#8a62f0"/>
    <stop offset=".38" stop-color="#e6e0ff"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".62" stop-color="#e3dcff"/>
    <stop offset=".78" stop-color="#8462e8"/><stop offset=".9" stop-color="#c2b4ff"/><stop offset="1" stop-color="#8f96f0"/>
  </linearGradient>
  <linearGradient id="gBandCushion" x1="0" y1="240" x2="0" y2="300" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#262490"/><stop offset=".35" stop-color="#2d2fa8"/><stop offset=".55" stop-color="#16146a"/>
    <stop offset="1" stop-color="#0c0b44"/>
  </linearGradient>
  <linearGradient id="gAdjust" x1="0" y1="296" x2="0" y2="318" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#4a7cff"/><stop offset=".5" stop-color="#2d49d8"/><stop offset="1" stop-color="#2b2fa0"/>
  </linearGradient>
  <linearGradient id="gSlider" x1="0" y1="315" x2="0" y2="333" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#cfe6ff"/><stop offset=".22" stop-color="#5f8cf0"/><stop offset=".55" stop-color="#1d2a92"/>
    <stop offset=".85" stop-color="#2a55d8"/><stop offset="1" stop-color="#6fe0ff"/>
  </linearGradient>

  <!-- ear cup -->
  <linearGradient id="gCap" x1="594" y1="0" x2="634" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#5b8dff"/><stop offset=".25" stop-color="#3236c0"/><stop offset=".6" stop-color="#1c1a80"/><stop offset="1" stop-color="#0f0d50"/>
  </linearGradient>
  <radialGradient id="gCapDome" cx="596" cy="387" r="20" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#9fe4ff"/><stop offset=".65" stop-color="#3a7bff"/><stop offset="1" stop-color="#2a2aa8"/>
  </radialGradient>
  <linearGradient id="gShell" x1="0" y1="337" x2="0" y2="442" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#5a62e8"/><stop offset=".15" stop-color="#3a40c4"/><stop offset=".3" stop-color="#8f9bff"/>
    <stop offset=".42" stop-color="#4a52d8"/><stop offset=".62" stop-color="#2b2fa8"/><stop offset=".78" stop-color="#5b6af0"/>
    <stop offset="1" stop-color="#1c1c78"/>
  </linearGradient>
  <linearGradient id="gRimCyan" x1="0" y1="342" x2="0" y2="435" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#8f7dff"/><stop offset=".35" stop-color="#56c8ff"/><stop offset=".55" stop-color="#ffffff"/>
    <stop offset=".75" stop-color="#5aa8ff"/><stop offset="1" stop-color="#a66bff"/>
  </linearGradient>
  <linearGradient id="gBody" x1="0" y1="334" x2="0" y2="446" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#7d7ce6"/><stop offset=".12" stop-color="#4e4cc8"/><stop offset=".26" stop-color="#7f86f4"/>
    <stop offset=".38" stop-color="#a9b0ff"/><stop offset=".5" stop-color="#6a70e6"/><stop offset=".66" stop-color="#3b3db8"/>
    <stop offset=".86" stop-color="#262690"/><stop offset="1" stop-color="#3a7dff"/>
  </linearGradient>
  <linearGradient id="gBodyHi" x1="0" y1="340" x2="0" y2="436" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#c9c6ff" stop-opacity=".5"/><stop offset=".2" stop-color="#ffffff" stop-opacity=".85"/>
    <stop offset=".45" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".7" stop-color="#b9bdff" stop-opacity=".55"/>
    <stop offset="1" stop-color="#6b72ff" stop-opacity=".2"/>
  </linearGradient>
  <linearGradient id="gBodyShade" x1="620" y1="0" x2="676" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#0f0d55" stop-opacity=".55"/><stop offset=".22" stop-color="#0f0d55" stop-opacity="0"/>
    <stop offset=".62" stop-color="#0f0d55" stop-opacity="0"/><stop offset="1" stop-color="#0a0940" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="gChromeRing" x1="0" y1="336" x2="0" y2="438" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".15" stop-color="#b9b2ff"/><stop offset=".35" stop-color="#4a3fc8"/>
    <stop offset=".55" stop-color="#2b2a9a"/><stop offset=".78" stop-color="#8f86ff"/><stop offset=".9" stop-color="#ffffff"/>
    <stop offset="1" stop-color="#c58cff"/>
  </linearGradient>
  <linearGradient id="gChromeRingH" x1="664" y1="0" x2="705" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".0"/><stop offset=".25" stop-color="#ffffff" stop-opacity=".35"/>
    <stop offset=".6" stop-color="#3a2aa8" stop-opacity=".2"/><stop offset="1" stop-color="#1a1060" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="gWall" x1="660" y1="0" x2="682" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#121058"/><stop offset=".4" stop-color="#3634a8"/><stop offset=".75" stop-color="#22208a"/><stop offset="1" stop-color="#100e4a"/>
  </linearGradient>
  <linearGradient id="gWallV" x1="0" y1="335" x2="0" y2="444" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#8f8cff" stop-opacity=".35"/><stop offset=".25" stop-color="#8f8cff" stop-opacity="0"/>
    <stop offset=".75" stop-color="#05051c" stop-opacity="0"/><stop offset="1" stop-color="#05051c" stop-opacity=".55"/>
  </linearGradient>
  <linearGradient id="gHoleWall" x1="676" y1="0" x2="701" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#3a35b8"/><stop offset=".35" stop-color="#1c1a78"/><stop offset="1" stop-color="#07062a"/>
  </linearGradient>
  <radialGradient id="gCushion" cx="684" cy="388" r="50" gradientUnits="userSpaceOnUse" gradientTransform="translate(684 388) scale(.32 1) translate(-684 -388)">
    <stop offset="0" stop-color="#05051c"/><stop offset=".8" stop-color="#0c0b3c"/><stop offset="1" stop-color="#28228e"/>
  </radialGradient>
  <radialGradient id="gHole" cx="686" cy="388" r="44" gradientUnits="userSpaceOnUse" gradientTransform="translate(686 388) scale(.3 1) translate(-686 -388)">
    <stop offset="0" stop-color="#1a1a70"/><stop offset=".6" stop-color="#05051a"/><stop offset="1" stop-color="#010108"/>
  </radialGradient>

  <!-- text -->
  <linearGradient id="gText" x1="0" y1="463" x2="0" y2="486" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef0ff"/><stop offset="1" stop-color="#a9c2ff"/>
  </linearGradient>
  <linearGradient id="gEvents" x1="0" y1="416" x2="0" y2="433" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ff"/>
  </linearGradient>
  <linearGradient id="gUnder" x1="470" y1="0" x2="1075" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#2f5cff" stop-opacity="0"/><stop offset=".25" stop-color="#3a6dff" stop-opacity=".75"/>
    <stop offset=".5" stop-color="#ffffff"/><stop offset=".75" stop-color="#3a6dff" stop-opacity=".75"/>
    <stop offset="1" stop-color="#2f5cff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="gBase" x1="160" y1="0" x2="1400" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#3a6dff" stop-opacity="0"/><stop offset=".12" stop-color="#6aa0ff" stop-opacity=".55"/>
    <stop offset=".88" stop-color="#6aa0ff" stop-opacity=".55"/><stop offset="1" stop-color="#3a6dff" stop-opacity="0"/>
  </linearGradient>

  <!-- filters -->
  <filter id="fGlowS" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="fGlowWave" x="-10%" y="-40%" width="120%" height="180%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b1"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b2"/>
    <feMerge><feMergeNode in="b1"/><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="fGlowText" x="-5%" y="-40%" width="110%" height="180%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/>
    <feFlood flood-color="#4d7bff" flood-opacity=".75"/><feComposite in2="b" operator="in" result="g"/>
    <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="fNoise" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .9  0 0 0 .1 0"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
  <filter id="fBlur6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="fHaze" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
</defs>'''


def build(frame='logo', bg=True, sparks=True):
    mark = frame == 'mark'
    if mark:
        sparks = False
    band, slider = headband()
    left = headset_left()
    mirror = 'translate(%s 0) scale(-1 1)' % f(2 * CX)

    def wave(pts, wid):
        d = catmull(pts, 0.55)
        return ('<g id="%s" filter="url(#fGlowWave)">'
                '<path d="%s" fill="none" stroke="#2f7bff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'
                '<path d="%s" fill="none" stroke="#bdf3ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
                '<path d="%s" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>'
                '</g>' % (wid, d, d, d))

    win = 'M' + ' L'.join('%s,%s' % (f(x), f(y)) for x, y in WAVE_IN)

    name = text_path('ΗΧΟΔΙΑΚΟΣΜΗΣΗ', [os.path.join(FONTDIR, 'commissioner-greek-500-normal.woff2')],
                     cap_h=19.5, x0=559, x1=980.5, baseline=484.3, runs=NAME_RUNS)
    events = text_path('EVENTS', [os.path.join(FONTDIR, 'commissioner-latin-400-normal.woff2')],
                       cap_h=15.8, x0=719, x1=826.5, baseline=432.8, runs=EVENTS_RUNS)

    if frame == 'full':
        vb = (0, 0, 1536, 1024)
    elif mark:
        vb = (582, 220, 376, 252)
    else:
        vb = (150, 205, 1260, 340)
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" width="%s" height="%s">' % (
        ' '.join(map(f, vb)), f(vb[2]), f(vb[3])),
        '<title>ΗΧΟΔΙΑΚΟΣΜΗΣΗ EVENTS</title>', DEFS]
    if bg:
        parts.append('<g id="background"><rect x="%s" y="%s" width="%s" height="%s" fill="url(#gBg)"/>' % vb +
                     '<rect x="%s" y="%s" width="%s" height="%s" fill="#000" filter="url(#fNoise)"/>' % vb +
                     '</g>')
    if mark:
        parts.append('<g id="halo"><circle cx="770" cy="368" r="100" fill="url(#gHaloMark)"/>'
                     '<ellipse cx="770" cy="378" rx="70" ry="40" fill="url(#gCore)"/></g>')
    else:
      parts.append('<g id="halo"><circle cx="770" cy="385" r="140" fill="url(#gHalo)"/>'
                 '<ellipse cx="770" cy="378" rx="70" ry="40" fill="url(#gCore)"/>'
                 '<rect x="400" y="400" width="740" height="140" fill="url(#gLow)"/></g>')
    if not mark:
      parts.append('<g id="haze" filter="url(#fHaze)" opacity=".75">'
                 '<ellipse cx="460" cy="398" rx="150" ry="34" fill="#2b4dff"/>'
                 '<ellipse cx="1080" cy="398" rx="150" ry="34" fill="#2b4dff"/>'
                 '<ellipse cx="590" cy="392" rx="40" ry="20" fill="#3d8bff"/>'
                 '<ellipse cx="950" cy="392" rx="40" ry="20" fill="#3d8bff"/>'
                 '</g>')
    # long faint baseline + side flares where the wave meets the cups
    if not mark:
      parts.append('<g id="baseline">'
                 '<rect x="160" y="401.2" width="1240" height="1.2" fill="url(#gBase)"/>'
                 '<ellipse cx="588" cy="390" rx="40" ry="9" fill="url(#gFlare)" opacity=".85"/>'
                 '<ellipse cx="952" cy="390" rx="40" ry="9" fill="url(#gFlare)" opacity=".85"/>'
                 '</g>')
    if sparks:
        import random
        rnd = random.Random(42)
        extra = []
        for cx0, cx1 in ((300, 610), (930, 1240)):
            for _ in range(70):
                x = rnd.uniform(cx0, cx1)
                spread = 55 if abs(x - (cx0 + cx1) / 2) < 110 else 30
                y = 400 + rnd.gauss(0, spread / 2)
                extra.append((x, y, rnd.choice((.6, .8, 1.0, 1.2)), 'b'))
        g = ['<g id="sparks">']
        for x, y, r, k in SPARKS + extra:
            fill = {'o': 'gSparkO', 'b': 'gSparkB', 'w': 'gSparkW'}[k]
            g.append('<circle cx="%s" cy="%s" r="%s" fill="url(#%s)"/>' % (f(x), f(y), f(r * 2.2), fill))
        g.append('</g>')
        parts.append(''.join(g))
    if not mark:
        parts.append(wave(WAVE_L, 'wave-left'))
        parts.append(wave(WAVE_R, 'wave-right'))
    parts.append('<g id="headset">')
    parts.append(band)
    parts.append('<g id="half-left">%s\n%s</g>' % (slider, left))
    parts.append('<g id="half-right" transform="%s">%s\n%s</g>' % (mirror, slider, left))
    parts.append('</g>')
    parts.append('<g id="wave-inner">'
                 '<path d="%s" fill="none" stroke="#8f8cff" stroke-width="3.2" stroke-linejoin="round" opacity=".45" filter="url(#fGlowS)"/>'
                 '<path d="%s" fill="none" stroke="#f4f2ff" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
                 '</g>' % (win, win))
    if mark:
        parts.append('</svg>')
        return '\n'.join(parts)
    parts.append('<g id="text-events" filter="url(#fGlowText)"><path d="%s" fill="url(#gEvents)"/></g>' % events)
    parts.append('<g id="text-name" filter="url(#fGlowText)"><path d="%s" fill="url(#gText)"/></g>' % name)
    parts.append('<g id="underline">'
                 '<rect x="470" y="514.4" width="605" height="1.6" fill="url(#gUnder)"/>'
                 '<ellipse cx="770" cy="515.2" rx="26" ry="4" fill="url(#gFlare)"/>'
                 '</g>')
    parts.append('</svg>')
    return '\n'.join(parts)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--frame', default='logo')
    ap.add_argument('--no-bg', action='store_true')
    ap.add_argument('--no-sparks', action='store_true')
    ap.add_argument('-o', required=True)
    a = ap.parse_args()
    open(a.o, 'w').write(build(a.frame, not a.no_bg, not a.no_sparks))
