# Vector redraw of the logo headphones as independent parts (all in the same 492x296 frame as the logo artwork):
# band.svg (headband + yokes), cap.svg (outer cap), shell.svg (chrome ring + neck), cush.svg (ear cushion), drv.svg (speaker driver).
# cap/shell/cush/drv are drawn for the LEFT cup; the page mirrors them for the right cup. all.svg = everything assembled (reference).
import os, sys
D = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)) + '/'
K = 0.355; W, H = 492, 296; CY = 203
DEFS = '''<defs>
<linearGradient id="chromeA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1f70"/><stop offset="0.1" stop-color="#3a42a8"/><stop offset="0.24" stop-color="#8088dc"/><stop offset="0.36" stop-color="#d6d6fb"/><stop offset="0.44" stop-color="#f4f2ff"/><stop offset="0.56" stop-color="#8d8aea"/><stop offset="0.68" stop-color="#3d3ab4"/><stop offset="0.82" stop-color="#262390"/><stop offset="0.94" stop-color="#15135c"/><stop offset="1" stop-color="#2266d0"/></linearGradient>
<linearGradient id="chromeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#221d90"/><stop offset="0.22" stop-color="#5650cc"/><stop offset="0.36" stop-color="#b9b2fa"/><stop offset="0.46" stop-color="#efeaff"/><stop offset="0.58" stop-color="#6a64dc"/><stop offset="0.74" stop-color="#2a2598"/><stop offset="1" stop-color="#0e0a48"/></linearGradient>
<linearGradient id="shadeX" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#040220" stop-opacity="0.45"/><stop offset="0.2" stop-color="#040220" stop-opacity="0.05"/><stop offset="0.45" stop-color="#040220" stop-opacity="0"/><stop offset="0.7" stop-color="#040220" stop-opacity="0.1"/><stop offset="1" stop-color="#040220" stop-opacity="0.5"/></linearGradient>
<radialGradient id="dome" cx=".72" cy=".3" r=".9"><stop offset="0" stop-color="#4a42ea"/><stop offset="0.4" stop-color="#2019a6"/><stop offset="0.8" stop-color="#0f0a52"/><stop offset="1" stop-color="#070430"/></radialGradient>
<linearGradient id="neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1964"/><stop offset=".3" stop-color="#07061c"/><stop offset=".75" stop-color="#05041a"/><stop offset="1" stop-color="#1a1a6a"/></linearGradient>
<radialGradient id="pad" cx=".62" cy=".5" r=".75"><stop offset="0" stop-color="#231a86"/><stop offset=".55" stop-color="#100a4a"/><stop offset="1" stop-color="#04031a"/></radialGradient>
<radialGradient id="hole" cx=".7" cy=".52" r=".8"><stop offset="0" stop-color="#1a1270"/><stop offset=".5" stop-color="#0b0736"/><stop offset="1" stop-color="#05031c"/></radialGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#e9e4ff"/><stop offset=".7" stop-color="#6fdcff"/><stop offset="1" stop-color="#b58cff"/></linearGradient>
<linearGradient id="rim2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46d6ff"/><stop offset=".5" stop-color="#7fe6d8"/><stop offset="1" stop-color="#d29bff"/></linearGradient>
<linearGradient id="strip" gradientUnits="userSpaceOnUse" x1="85" y1="0" x2="405" y2="0"><stop offset="0" stop-color="#3a34b8"/><stop offset="0.1" stop-color="#5a50d8"/><stop offset="0.2" stop-color="#b9adff"/><stop offset="0.32" stop-color="#f4efff"/><stop offset="0.5" stop-color="#ffffff"/><stop offset="0.68" stop-color="#f4efff"/><stop offset="0.8" stop-color="#b9a0ff"/><stop offset="0.9" stop-color="#5a50d8"/><stop offset="1" stop-color="#3a34b8"/></linearGradient>
<linearGradient id="padX" gradientUnits="userSpaceOnUse" x1="118" y1="0" x2="374" y2="0"><stop offset="0" stop-color="#06042a"/><stop offset="0.25" stop-color="#120d58"/><stop offset="0.5" stop-color="#2c24be"/><stop offset="0.75" stop-color="#120d58"/><stop offset="1" stop-color="#06042a"/></linearGradient>
<linearGradient id="padY" gradientUnits="userSpaceOnUse" x1="0" y1="34" x2="0" y2="100"><stop offset="0" stop-color="#05031c" stop-opacity="0"/><stop offset=".55" stop-color="#05031c" stop-opacity=".25"/><stop offset="1" stop-color="#05031c" stop-opacity=".6"/></linearGradient>
<radialGradient id="flare" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8f86ff" stop-opacity=".95"/><stop offset=".5" stop-color="#5a4ff5" stop-opacity=".5"/><stop offset="1" stop-color="#3b31d8" stop-opacity="0"/></radialGradient>
<linearGradient id="slider" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f89f2"/><stop offset="0.3" stop-color="#4a44cc"/><stop offset="0.65" stop-color="#231f8c"/><stop offset="1" stop-color="#120f5a"/></linearGradient>
<linearGradient id="yoke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#35bfff"/><stop offset="0.15" stop-color="#5a6fe0"/><stop offset="0.4" stop-color="#cfd5ff"/><stop offset="0.6" stop-color="#4a50c8"/><stop offset="1" stop-color="#1a1876"/></linearGradient>
<linearGradient id="nub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9f4"/><stop offset=".5" stop-color="#b48cff"/><stop offset="1" stop-color="#3a2fc8"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="haze" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eeff"/><stop offset=".18" stop-color="#8f9fe0"/><stop offset=".45" stop-color="#27347f"/><stop offset=".62" stop-color="#101747"/><stop offset=".82" stop-color="#5f7be6"/><stop offset="1" stop-color="#151b52"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4699"/><stop offset=".3" stop-color="#10153f"/><stop offset=".7" stop-color="#05061a"/><stop offset="1" stop-color="#232c75"/></linearGradient>
<radialGradient id="cone" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#2b3690"/><stop offset=".45" stop-color="#0c1040"/><stop offset="1" stop-color="#02030d"/></radialGradient>
<radialGradient id="dcap" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#cfe0ff"/><stop offset=".25" stop-color="#5b74e6"/><stop offset=".7" stop-color="#141a5c"/><stop offset="1" stop-color="#06081f"/></radialGradient>
<linearGradient id="copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".5" stop-color="#b8742c"/><stop offset="1" stop-color="#5a3310"/></linearGradient>
</defs>'''
def el(cx, cy, ry, fill, extra='', rx=None): return f'<ellipse cx="{cx:.2f}" cy="{cy}" rx="{(ry*K if rx is None else rx):.2f}" ry="{ry}" fill="{fill}" {extra}/>'
def slab(x0, x1, cy, ry, fill, extra=''):
    rx = ry * K
    return f'<path d="M{x0} {cy-ry} L{x1} {cy-ry} A{rx:.2f} {ry} 0 0 1 {x1} {cy+ry} L{x0} {cy+ry} A{rx:.2f} {ry} 0 0 1 {x0} {cy-ry}Z" fill="{fill}" {extra}/>'
def arcF(x, cy, ry, a=1): rx = ry * K; return f'M{x} {cy-ry*a:.1f} A{rx:.2f} {ry} 0 0 1 {x} {cy+ry*a:.1f}'      # front (right) edge
def arcB(x, cy, ry, a=1): rx = ry * K; return f'M{x} {cy+ry*a:.1f} A{rx:.2f} {ry} 0 0 1 {x} {cy-ry*a:.1f}'      # back (left) edge
TILT = 'transform="rotate(-8 88 203)"'

# ---- outer cap: dome + first chrome ring
cap = f'<g {TILT}>'
cap += '<path d="M52 155 C35 157 20 180 20 205 C20 230 34 250 52 253Z" fill="url(#dome)"/>'
cap += '<path d="M22 200 L13 206 L22 212Z" fill="url(#nub)"/><circle cx="15" cy="206" r="5" fill="#ffc8f0" opacity=".45" filter="url(#soft)"/>'
cap += '<path d="M35 172 C28 185 26 213 31 235" fill="none" stroke="#58d8ff" stroke-width="3.2" opacity=".55" filter="url(#soft)"/><path d="M35 172 C28 185 26 213 31 235" fill="none" stroke="#7fe4ff" stroke-width="1.1" stroke-linecap="round"/>'
cap += '<path d="M27 230 C32 243 41 250 52 252" fill="none" stroke="#a678ff" stroke-width="1.1" opacity=".8" stroke-linecap="round"/>'
cap += slab(42, 60, CY, 49, 'url(#chromeB)') + slab(42, 60, CY, 49, 'url(#shadeX)')
cap += f'<path d="{arcB(42, CY, 49, .96)}" fill="none" stroke="#5fd6ff" stroke-width="1" opacity=".9"/>'
cap += f'<path d="{arcF(60, CY, 49, .98)}" fill="none" stroke="#0a0733" stroke-width="1.6"/>'
cap += '</g>'
# ---- shell: dark neck + main chrome ring
sh = f'<g {TILT}>'
sh += slab(58, 70, CY, 55, '#05031c') + slab(98, 130, CY, 59, 'url(#neck)')
for i, x in enumerate((104, 108, 112, 116, 120)): sh += f'<path d="{arcF(x, CY, 57, .93)}" fill="none" stroke="#2a2a80" stroke-width=".5" opacity=".55" stroke-dasharray="2.2 2.6"/>'
sh += slab(68, 100, CY, 62, 'url(#chromeA)') + slab(68, 100, CY, 62, 'url(#shadeX)')
sh += f'<path d="{arcB(68, CY, 62, .97)}" fill="none" stroke="#ffffff" stroke-width="3" opacity=".35" filter="url(#soft)"/><path d="{arcB(68, CY, 62, .97)}" fill="none" stroke="#ffffff" stroke-width="1.3"/>'
sh += f'<path d="{arcB(73.5, CY, 60, .9)}" fill="none" stroke="#ffffff" stroke-width=".7" opacity=".7"/>'
sh += f'<path d="{arcF(100, CY, 62, .98)}" fill="none" stroke="#35c8ff" stroke-width="4" opacity=".5" filter="url(#soft)"/><path d="{arcF(100, CY, 62, .98)}" fill="none" stroke="#49d2ff" stroke-width="1.8"/>'
sh += f'<path d="{arcF(84, CY, 62, .985)}" fill="none" stroke="#0a0733" stroke-width="2.2" opacity=".8"/><path d="{arcF(86, CY, 62, .97)}" fill="none" stroke="#cfd4ff" stroke-width=".7" opacity=".8"/>'
sh += f'<path d="{arcB(68, CY, 62, 1)}" fill="none" stroke="#0a0733" stroke-width=".5" opacity=".6"/>'
sh += '</g>'
# ---- ear cushion
cu = slab(128, 143, 201, 63, '#04031a', '')
cu += el(144, 201, 65, '#05041c', 'stroke="#1c1a6e" stroke-width=".8"', rx=26)
cu += '<ellipse cx="142" cy="200" rx="17.5" ry="59" fill="none" stroke="#bcd0ff" stroke-width="4.5" opacity=".35" filter="url(#soft)"/>'
cu += '<ellipse cx="142" cy="200" rx="17.5" ry="59" fill="#05031c" stroke="url(#rim)" stroke-width="1.9"/>'
cu += '<ellipse cx="143.5" cy="201" rx="14.5" ry="54" fill="url(#hole)" stroke="url(#rim2)" stroke-width=".7" stroke-opacity=".75"/>'
cu += '<path d="M126 176 A17.5 59 0 0 1 135 145" fill="none" stroke="#fff" stroke-width="1.2" opacity=".9" stroke-linecap="round"/>'
cu += '<path d="M150 195 H167" stroke="#fff" stroke-width=".7" opacity=".85" stroke-linecap="round"/><circle cx="159" cy="195" r="2.6" fill="#cfe6ff" opacity=".5" filter="url(#soft)"/>'
cu += '<path d="M168 226 A26 65 0 0 1 157 259" fill="none" stroke="#8f6bff" stroke-width="1" opacity=".7" stroke-linecap="round"/>'
# ---- headband with yokes
OUT = 'M85 118 A160.7 106 0 0 1 405 118'
bd = f'<path d="{OUT}" fill="none" stroke="#7a3df0" stroke-width="9" opacity=".35" filter="url(#haze)"/>'
bd += '<path d="M85 118 A160.7 106 0 0 1 405 118 L371 128 L348 100 A115.6 66 0 0 0 142 100 L119 128Z" fill="url(#slider)"/>'
bd += '<path d="M88.5 119 A157.2 102.8 0 0 1 401.5 119" fill="none" stroke="url(#strip)" stroke-width="5.5" opacity=".95"/>'
bd += '<path d="M118 90 A144 101.5 0 0 1 374 90 L348 100 A115.6 66 0 0 0 142 100Z" fill="url(#padX)"/><path d="M118 90 A144 101.5 0 0 1 374 90 L348 100 A115.6 66 0 0 0 142 100Z" fill="url(#padY)"/>'
bd += '<ellipse cx="245" cy="37" rx="50" ry="9" fill="url(#flare)" clip-path="url(#padclip)"/>'
bd += '<path d="M118 90 A144 101.5 0 0 1 374 90" fill="none" stroke="#0a0733" stroke-width="1" opacity=".55"/>'
bd += '<path d="M142 100 A115.6 66 0 0 1 348 100" fill="none" stroke="#35c8ff" stroke-width="3.5" opacity=".45" filter="url(#soft)"/><path d="M119 128 L142 100 A115.6 66 0 0 1 348 100 L371 128" fill="none" stroke="#45d0ff" stroke-width="1.4" stroke-linejoin="round"/>'
bd += '<path d="M85 118 A160.7 106 0 0 1 118 79 L118 90 L142 100 L119 128Z" fill="#120d55" opacity=".0"/><path d="M405 118 A160.7 106 0 0 0 372 79 L374 90 L348 100 L371 128Z" fill="#120d55" opacity=".0"/>'
bd += f'<path d="{OUT}" fill="none" stroke="#ffffff" stroke-width="1.3" opacity=".95"/>'
bd += '<path d="M112 84 A160.7 106 0 0 1 150 55" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8" stroke-linecap="round" transform="translate(3 3.5)" filter="url(#soft)"/>'
bd += '<path d="M96 122 A150 98 0 0 1 124 88" fill="none" stroke="#8f8cff" stroke-width="5" opacity=".55" stroke-linecap="round" filter="url(#soft)"/><path d="M394 122 A150 98 0 0 0 366 88" fill="none" stroke="#8f8cff" stroke-width="5" opacity=".45" stroke-linecap="round" filter="url(#soft)"/>'
bd += '<path d="M118 90 L142 100 M374 90 L348 100" stroke="#0a0733" stroke-width="1.4"/>'
yk = '<path d="M81 123 Q80 118 87 118 L109 118 Q116 118 116 124 L116 135 Q116 140 109 140 L87 140 Q80 140 80.5 135Z" fill="url(#yoke)"/><path d="M81.5 124 Q98 128.5 116 124" fill="none" stroke="#fff" stroke-width=".7" opacity=".7"/><path d="M80.8 123 L80.6 135" stroke="#49d2ff" stroke-width="1.3"/>'
bd += yk + f'<g transform="translate({W-2} 0) scale(-1 1)">{yk}</g>'
CLIPS = '<defs><clipPath id="stripclip"><path d="M60 0 H430 V130 H374 V90 A144 101.5 0 0 0 118 90 V130 H60Z"/></clipPath><clipPath id="padclip"><path d="M118 90 A144 101.5 0 0 1 374 90 L348 100 A115.6 66 0 0 0 142 100Z"/></clipPath></defs>'
# ---- speaker driver (inside the cup; hidden once the shell closes)
cx = 112; b = ''
b += slab(cx-34, cx-20, CY, 30, 'url(#dark)') + el(cx-34, CY, 30, '#0a0d2e', 'stroke="#5f7be6" stroke-width=".5"')
b += slab(cx-22, cx-19, CY, 33, 'url(#copper)') + slab(cx-18, cx, CY, 56, 'url(#steel)', 'stroke="#0a0d2e" stroke-width=".4"')
for i in range(-4, 5): b += f'<rect x="{cx-15-abs(i)*0.9:.1f}" y="{CY+i*11-3.2}" width="9" height="6.4" rx="1.5" fill="#05061a" opacity=".8"/>'
b += el(cx, CY, 56, 'url(#steel)', 'stroke="#eaf0ff" stroke-width=".6"') + el(cx, CY, 51, '#070920') + el(cx, CY, 48.5, '#11163f', 'stroke="#2a357e" stroke-width="1.5"') + el(cx, CY, 42, 'url(#cone)')
for r, o in ((35, .5), (29, .4), (22, .3)): b += el(cx, CY, r, 'none', f'stroke="#6f8cff" stroke-width=".35" opacity="{o}"')
b += el(cx+.6, CY, 14, 'url(#dcap)', 'stroke="#9fc2ff" stroke-width=".4"')
b += f'<path d="M{cx+10.5} {CY-46} A{56*K:.1f} 56 0 0 1 {cx+19} {CY-11}" fill="none" stroke="#fff" stroke-width="1" opacity=".55" stroke-linecap="round"/>'
def svg(name, body): open(D+name+'.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{DEFS}{CLIPS}{body}</svg>')
svg('cap', cap); svg('shell', sh); svg('cush', cu); svg('band', bd); svg('drv', b)
side = cap + sh + cu
svg('all', side + f'<g transform="translate({W-1} 0) scale(-1 1)">{side}</g>' + bd)
print({f: os.path.getsize(D+f) for f in sorted(os.listdir(D)) if f.endswith('.svg')})
