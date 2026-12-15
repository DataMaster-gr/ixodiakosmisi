// Scroll intro of the new brand (test page index-intro2.html, Kostas 2026-12-15). The section is three screens tall and its
// stage stays pinned, so the visitor scrolls two screens through it: p = 0 at the top, 0.5 after the first screen, 1 after the second.
//   0 -> 0.5  WELCOME / Καλώς ήλθατε crumbles into dust (as on index-logo3) while the light of the cardiogram draws the logo in
//             the middle of the screen: the CSS animations of img/brand/logo-intro.svg are paused and scrubbed by p.
//   0.5 -> 1  the logo shrinks into its place in the hero (.i2-slot) while the navbar and the phone bar slide in (--i2n on <html>)
//             and the headline and buttons fade in.
// When scrolling pauses inside the intro, the page glides on to the next stop (0, 0.5 or 1) in the direction of scrolling.
// Scrolling back plays it backwards.
{
  const sec = document.querySelector('.i2');
  if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const q = s => sec.querySelector(s), stage = q('.i2-stage'), slot = q('.i2-slot'), logo = q('svg.lgi'), copy = q('.i2-copy'), hint = q('.i2-hint'), wc = q('.i2-welcome');
    const root = document.documentElement, hd = document.querySelector('header.top');
    sec.classList.add('js');
    logo.classList.add('run');
    const anims = logo.getAnimations({subtree: true}); anims.forEach(a => a.pause());
    const LOGO_MS = 4150;   // end of the last part (tagline) in the .lgi timeline
    const clamp = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, outC = t => 1 - Math.pow(1 - t, 3);

    // ---- WELCOME words and their dust (the effect of index-logo3, in the colours and type of the new brand, no glow) ----
    const wx = wc.getContext('2d');
    let WW = 0, WH = 0, dpr = 1, crisp = null, parts = [], bx0 = 0, bx1 = 1, lastD = -1;
    const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const words = c => {
      const f = Math.round(Math.min(WW * (WW < 600 ? 0.13 : 0.1), WH * 0.14, 112)), cy = WH * 0.5, cx = WW / 2, ls = 'letterSpacing' in c;
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.font = '600 ' + Math.round(f * 0.24) + "px Manrope, sans-serif"; if (ls) c.letterSpacing = Math.round(f * 0.16) + 'px';
      c.fillStyle = '#3FD0C0'; c.fillText('WELCOME', cx + (ls ? f * 0.08 : 0), cy - f * 0.72);
      if (ls) c.letterSpacing = '-' + (f * 0.02).toFixed(1) + 'px';
      c.font = '700 ' + f + "px Manrope, sans-serif"; c.fillStyle = '#F1FBF9'; c.fillText('Καλώς ήλθατε', cx, cy + f * 0.3);
    };
    const build = () => {
      const r = wc.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); WW = r.width; WH = r.height;
      wc.width = WW * dpr; wc.height = WH * dpr;
      crisp = document.createElement('canvas'); crisp.width = wc.width; crisp.height = wc.height;
      const cc = crisp.getContext('2d'); cc.setTransform(dpr, 0, 0, dpr, 0, 0); words(cc);
      const sm = document.createElement('canvas'); sm.width = Math.ceil(WW); sm.height = Math.ceil(WH);
      const sc = sm.getContext('2d', {willReadFrequently: true}); words(sc);
      const im = sc.getImageData(0, 0, sm.width, sm.height).data; parts = []; bx0 = 1e9; bx1 = -1e9;
      for (let y = 0; y < sm.height; y += 2) for (let x = 0; x < sm.width; x += 2) {
        const i = (y * sm.width + x) * 4, a = im[i + 3]; if (a < 50) continue;
        parts.push([x, y, a / 255, im[i] > 180]); if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      }
      parts.forEach((pt, i) => { const xn = (pt[0] - bx0) / Math.max(1, bx1 - bx0); pt.push(xn * 0.45 + rnd(i, 1) * 0.25, 60 + rnd(i, 2) * 220, -(30 + rnd(i, 3) * 170), rnd(i, 4) * 6.283, 0.8 + rnd(i, 5) * 1.6); });
      lastD = -1;
    };
    const welcome = d => {
      if (d === lastD) return; lastD = d;
      wx.setTransform(1, 0, 0, 1, 0, 0); wx.clearRect(0, 0, wc.width, wc.height);
      if (d >= 1 || !crisp) return;
      if (d <= 0) { wx.drawImage(crisp, 0, 0); return; }
      const fx = (bx0 + (bx1 - bx0) * d / 0.45) * dpr;
      wx.save(); wx.drawImage(crisp, 0, 0);
      const m = wx.createLinearGradient(fx - 30 * dpr, 0, fx + 10 * dpr, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000');
      wx.globalCompositeOperation = 'destination-in'; wx.fillStyle = m; wx.fillRect(0, 0, wc.width, wc.height); wx.restore();
      wx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let pass = 0; pass < 2; pass++) {
        wx.fillStyle = pass ? '#F1FBF9' : '#3FD0C0';
        for (let i = 0; i < parts.length; i++) {
          const pt = parts[i]; if (pt[3] !== !!pass) continue;
          const [x, y, a, , th, vx, vy, ph, sz] = pt; if ((x - bx0) / Math.max(1, bx1 - bx0) * 0.45 > d) continue;
          const l = clamp((d - th) / 0.3); if (l >= 1) continue;
          const e = l * l, sw = Math.sin(ph + l * 5) * 14 * e;
          wx.globalAlpha = a * Math.pow(1 - l, 1.3);
          const s = sz * (1 - 0.5 * l) + (l > 0 ? 0 : 0.6);
          wx.fillRect(x + vx * e + sw, y + vy * e + Math.cos(ph + l * 4) * 8 * e, s, s);
        }
      }
      wx.globalAlpha = 1;
    };

    // ---- where the logo starts (big, in the middle of the screen) and ends (its slot in the hero) ----
    let S = null;
    const measure = () => {
      logo.style.transform = ''; const nh = hd ? hd.offsetHeight : 0; sec.style.setProperty('--navh', nh + 'px');
      const st = stage.getBoundingClientRect(), r = logo.getBoundingClientRect();
      const w0 = Math.min(st.width * (st.width < 700 ? 0.9 : 0.68), 760, (st.height * 0.62) * r.width / r.height);
      S = {x: st.left + (st.width - w0) / 2 - r.left, y: st.top + st.height * 0.48 - w0 * r.height / r.width / 2 - r.top, s: w0 / r.width};
    };
    let p = -1, lp = -2;
    const read = () => { const r = sec.getBoundingClientRect(), run = r.height - stage.offsetHeight; p = clamp(-r.top / Math.max(1, run)); };
    const draw = () => {
      if (p === lp) return; lp = p;
      // scroll 1
      welcome(ease(seg(p, 0.02, 0.36)));
      hint.style.opacity = (1 - seg(p, 0, 0.04)).toFixed(3); hint.style.visibility = p > 0.05 ? 'hidden' : '';
      const lt = seg(p, 0.06, 0.48) * LOGO_MS; anims.forEach(a => { a.currentTime = lt; });
      // scroll 2
      const m = ease(seg(p, 0.52, 0.86)), k = 1 - m;
      logo.style.transform = 'translate(' + (S.x * k).toFixed(2) + 'px,' + (S.y * k).toFixed(2) + 'px) scale(' + (1 + (S.s - 1) * k).toFixed(4) + ')';
      root.style.setProperty('--i2n', outC(seg(p, 0.6, 0.86)).toFixed(3));
      const c = seg(p, 0.7, 0.95); copy.style.opacity = c.toFixed(3); copy.style.transform = 'translateY(' + ((1 - outC(c)) * 24).toFixed(1) + 'px)';
      copy.style.pointerEvents = c > 0.6 ? 'auto' : 'none';
    };
    // ---- glide on to the next stop when scrolling pauses inside the intro ----
    // It always continues in the direction the visitor was scrolling (never pulls back to the stop they left: that was the
    // "back and forth" with a slow mouse wheel), waits for a real pause, never runs while a finger is on the screen, and any
    // new wheel, touch or key input cancels a glide straight away.
    let idle = 0, gliding = false, glideEnd = 0, touching = false, dir = 1, lastY = scrollY;
    const stopAt = v => sec.offsetTop + v * (sec.offsetHeight - stage.offsetHeight);
    const settle = () => {
      if (gliding || touching || window.i2NoSnap || p <= 0.002 || p >= 0.998) return;
      const v = dir > 0 ? (p < 0.5 ? 0.5 : 1) : (p > 0.5 ? 0.5 : 0);
      if (Math.abs(v - p) < 0.004) return;
      gliding = true; scrollTo({top: stopAt(v), behavior: 'smooth'});
      clearTimeout(glideEnd); glideEnd = setTimeout(() => { gliding = false; }, 1100);
    };
    const cancel = () => { clearTimeout(idle); if (gliding) { gliding = false; clearTimeout(glideEnd); scrollTo({top: scrollY, behavior: 'instant'}); } };
    addEventListener('wheel', cancel, {passive: true});
    addEventListener('keydown', cancel);
    addEventListener('touchstart', () => { touching = true; cancel(); }, {passive: true});
    addEventListener('touchend', () => { touching = false; clearTimeout(idle); idle = setTimeout(settle, 260); }, {passive: true});
    addEventListener('touchcancel', () => { touching = false; }, {passive: true});
    let raf = 0;
    const frame = () => { raf = 0; read(); draw(); };
    addEventListener('scroll', () => {
      const y = scrollY; if (!gliding && Math.abs(y - lastY) > 1) dir = y > lastY ? 1 : -1; lastY = y;
      if (!raf) raf = requestAnimationFrame(frame);
      if (!gliding) { clearTimeout(idle); idle = setTimeout(settle, 260); }
    }, {passive: true});
    const relayout = () => { measure(); build(); lp = -2; read(); draw(); };
    new ResizeObserver(relayout).observe(stage);
    if (document.fonts) document.fonts.ready.then(relayout);
    relayout();
  }
}
