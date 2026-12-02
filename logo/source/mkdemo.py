import re,sys
svg=open('layers.svg').read()
svg=re.sub(r' width="[\d.]+" height="[\d.]+"','',svg,count=1)
svg=svg.replace('<title>ΗΧΟΔΙΑΚΟΣΜΗΣΗ EVENTS</title>','')
L=[('back',['haze','baseline','sparks'],-90),('waves',['wave-left','wave-right'],-35),('halo',['halo'],-15),
   ('inner',['wave-inner'],0),('head',['headset'],35),('text',['text-events','text-name','underline'],70)]
css=[]; html=[]
for i,(n,ids,z) in enumerate(L):
    sel=''.join(':not(#%s)'%x for x in ids)
    css.append('.l-%s svg>g%s{display:none}'%(n,sel))
    s=svg if i==0 else re.sub(r'<defs>.*?</defs>','',svg,flags=re.S)
    html.append('<div class="ly l-%s" style="--z:%d">%s</div>'%(n,z,s))
page='''<title>Λογότυπο 3D</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500&display=swap" rel="stylesheet">
<style>
/* VOICE occasion, a brand reveal
   IDEA a stage: the logo floats in layers like a lit stage set
   PICTURE the vector logo split into six depth layers, tilting in 3D
   COLOUR near-black violet ground, logo's own blues; ivory ink
   TYPE Commissioner (the logo's letterforms) for everything
   LAYOUT stage fills the screen; a slim control bar along the bottom */
:root{color-scheme:dark;--bg:#0b0618;--ink:#ecebff;--mute:#a9a6d6;--line:#2a2350;--acc:#6fd8ff}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:radial-gradient(120% 80% at 50% 45%,#22106a 0%,#140838 45%,#07030f 100%) var(--bg);color:var(--ink);font:15px/1.5 Commissioner,system-ui,sans-serif;overflow:hidden;display:grid;grid-template-rows:auto 1fr auto}
header,footer{padding:14px max(4vw,16px,env(safe-area-inset-left,0px));padding-right:max(4vw,16px,env(safe-area-inset-right,0px))}
header h1{margin:0;font-size:18px;font-weight:500;letter-spacing:-.01em}
header p{margin:2px 0 0;color:var(--mute);font-size:13px}
.stage{perspective:1400px;display:grid;place-items:center;touch-action:none;cursor:grab}
.rig{position:relative;width:min(96vw,1200px);aspect-ratio:1260/340;transform-style:preserve-3d;will-change:transform}
.ly{position:absolute;inset:0;transform:translateZ(calc(var(--z)*1px*var(--d,1)))}
.ly svg{width:100%;height:100%;display:block;overflow:visible}
footer{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;border-top:1px solid var(--line);padding-bottom:max(14px,env(safe-area-inset-bottom,0px))}
label{display:flex;align-items:center;gap:10px;color:var(--mute);font-size:14px}
input[type=range]{width:180px;accent-color:var(--acc)}
button{font:inherit;font-size:14px;color:var(--ink);background:transparent;border:1px solid #4a4290;padding:8px 14px;border-radius:2px;cursor:pointer;min-height:40px}
button:hover{border-color:var(--acc)}
button[aria-pressed=true]{background:#1d1650;border-color:var(--acc)}
.hint{margin-left:auto;color:var(--mute);font-size:13px}
@media(max-width:600px){.hint{display:none}input[type=range]{width:130px}}
@@CSS@@
</style>
<header><h1>ΗΧΟΔΙΑΚΟΣΜΗΣΗ EVENTS · vector λογότυπο σε 3D</h1><p>Το ίδιο SVG, χωρισμένο σε 6 επίπεδα βάθους (φόντο, κύματα, φωτοστέφανο, εσωτερικό κύμα, ακουστικά, κείμενο).</p></header>
<main class="stage" id="stage"><div class="rig" id="rig">@@HTML@@</div></main>
<footer>
<label for="depth">Βάθος επιπέδων <input id="depth" type="range" min="0" max="3" step=".05" value="1"></label>
<button id="motion" aria-pressed="true">Αυτόματη κίνηση</button>
<button id="reset">Επαναφορά</button>
<span class="hint">Σύρετε ή κουνήστε το ποντίκι πάνω στη σκηνή</span>
</footer>
<script>
{
const rig=document.getElementById('rig'),st=document.getElementById('stage'),dp=document.getElementById('depth'),mb=document.getElementById('motion');
let auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,tx=0,ty=0,rx=0,ry=0,t0=performance.now(),drag=false;
mb.setAttribute('aria-pressed',auto);
const setD=()=>rig.style.setProperty('--d',dp.value*rig.clientWidth/1200);dp.oninput=setD;setD();const rz=new ResizeObserver(setD);rz.observe(rig);
mb.onclick=()=>{auto=!auto;mb.setAttribute('aria-pressed',auto)};
document.getElementById('reset').onclick=()=>{tx=ty=0;dp.value=1;setD()};
const mv=e=>{const r=st.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*50;ty=-((e.clientY-r.top)/r.height-.5)*30};
st.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||drag)mv(e)});
st.addEventListener('pointerdown',e=>{drag=true;mv(e)});
addEventListener('pointerup',()=>drag=false);
st.addEventListener('pointerleave',()=>{if(!drag){tx=0;ty=0}});
const tick=now=>{const t=(now-t0)/1000;
 const ax=auto?Math.sin(t*.6)*16:0,ay=auto?Math.sin(t*.43)*6:0;
 ry+=((tx+ax)-ry)*.06;rx+=((ty+ay)-rx)*.06;
 rig.style.transform='rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)';
 requestAnimationFrame(tick)};
requestAnimationFrame(tick);
}
</script>'''.replace('@@CSS@@','\n'.join(css)).replace('@@HTML@@','\n'.join(html))
open(sys.argv[1],'w').write(page)
