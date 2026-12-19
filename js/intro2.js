// Scroll intro of the new brand (home page index2.html and test page index-intro2.html, Kostas 2026-12-15). The section is three screens tall and its
// stage stays pinned, so the visitor scrolls two screens through it: p = 0 at the top, 0.5 after the first screen, 1 after the second.
//   0 -> 0.5  WELCOME / Καλώς ήλθατε crumbles into dust (as on index-logo3) while the light of the cardiogram draws the logo in
//             the middle of the screen: the CSS animations of img/brand/logo-intro.svg are paused and scrubbed by p.
//   0.5 -> 1  the logo shrinks into its place in the hero (.i2-slot) while the navbar and the phone bar slide in (--i2n on <html>)
//             and the headline and buttons fade in.
// Scrolling back plays it backwards. No automatic glide: it stays wherever the visitor stops.
// Once per visit (Kostas 2026-12-15): the intro plays on the first home view of a browser session; coming back to the home
// page in the same visit (sessionStorage, cleared when the browser closes) opens straight on the finished hero. ?intro forces it.
{
  const sec = document.querySelector('.i2');
  let seen = false;
  try { seen = sessionStorage.getItem('ixo-intro') === '1' && !/[?&]intro\b/.test(location.search); sessionStorage.setItem('ixo-intro', '1'); } catch (e) {}
  // .i2-pre on <html> (inline script in <head>) hides the page until the intro is set up, so the final hero never flashes first
  const reveal = () => document.documentElement.classList.remove('i2-pre');
  if (sec && !seen && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const q = s => sec.querySelector(s), stage = q('.i2-stage'), slot = q('.i2-slot'), logo = q('svg.lgi'), copy = q('.i2-copy'), hint = q('.i2-hint'), wc = q('.i2-welcome');
    const root = document.documentElement, hd = document.querySelector('header.top');
    sec.classList.add('js');
    logo.classList.add('run');
    let anims = logo.getAnimations({subtree: true}); anims.forEach(a => a.pause());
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
      const r = stage.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); WW = r.width; WH = r.height;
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
      // big screens scale the whole page with CSS zoom (html{zoom} in style.css): rectangles come back zoomed, while offsets,
      // margins and transforms are in the page's own pixels, so everything is converted to those (z = 1 everywhere else)
      const sb = stage.getBoundingClientRect(), z = sb.height / Math.max(1, stage.offsetHeight) || 1, lb = logo.getBoundingClientRect();
      const st = {left: sb.left / z, top: sb.top / z, width: sb.width / z, height: sb.height / z}, r = {left: lb.left / z, top: lb.top / z, width: lb.width / z, height: lb.height / z};
      const w0 = Math.min(st.width * (st.width < 700 ? 0.9 : 0.68), 760, (st.height * 0.62) * r.width / r.height);
      S = {x: st.left + (st.width - w0) / 2 - r.left, y: st.top + st.height * 0.48 - w0 * r.height / r.width / 2 - r.top, s: w0 / r.width};
      // Less scrolling past the finished hero (Kostas 2026-12-15): the hero sits at the top of the stage, and the empty bottom of
      // the stage (at most 26% of the screen) is taken off the intro's scroll length (see below).
      const ib = Math.max(slot.offsetTop + slot.offsetHeight, copy.offsetTop + copy.offsetHeight) + Math.min(64, Math.max(36, st.height * 0.06));
      // On short screens (small phones, phones held sideways) the finished hero is taller than the screen: then the stage lets it
      // run past its bottom edge (overflow-y visible) and the next section moves down by the difference, so no text is cut off
      // (screen-size audit 2026-12-16).
      const room = st.height - ib;
      // The empty bottom is no longer covered by the next section sliding up over the pinned stage (Kostas 2026-12-19: the divider
      // looked like it moved on its own when scrolling a little at the end). Instead the section is shorter by the same amount: the
      // intro runs over the shorter distance and ends exactly when the stage unpins, so after it everything scrolls together.
      const cut = room >= 0 ? Math.round(Math.min(room, st.height * 0.26)) : 0;
      sec.style.height = cut ? 'calc(' + (300 / z).toFixed(3) + 'svh - ' + cut + 'px)' : '';
      sec.style.marginBottom = room >= 0 ? '' : Math.round(-room) + 'px';
    };
    let p = -1, lp = -2;
    const read = () => { const r = sec.getBoundingClientRect(), run = r.height - stage.getBoundingClientRect().height; p = clamp(-r.top / Math.max(1, run)); };
    // Once the logo has landed (p = 1) the page "settles" (Kostas 2026-12-19): the paused logo animations are cancelled (the logo
    // stays as a still picture in its final state) and the stage is no longer sticky but sits at the bottom of the section, which
    // is exactly where sticky held it, and the empty WELCOME canvas and the scroll cue are taken out (display none). Otherwise ~50 GPU layers stayed alive under the rest of the page and the divider, which
    // overlaps the stage, got a layer of its own that jumped by a pixel while scrolling on scaled screens (Windows 125%).
    // Scrolling back into the intro restores the animations and the pinning.
    let done = false;
    const settle = on => {
      if (on === done) return; done = on;
      sec.classList.toggle('done', on);
      if (on) { anims.forEach(a => a.cancel()); logo.classList.remove('run'); }
      else { logo.classList.add('run'); anims = logo.getAnimations({subtree: true}); anims.forEach(a => a.pause()); }
    };
    const draw = () => {
      if (p === lp) return; lp = p;
      if (p < 1) settle(false);
      // scroll 1
      welcome(ease(seg(p, 0.02, 0.36)));
      hint.style.opacity = (1 - seg(p, 0, 0.04)).toFixed(3); hint.style.visibility = p > 0.05 ? 'hidden' : '';
      const lt = seg(p, 0.06, 0.48) * LOGO_MS; anims.forEach(a => { a.currentTime = lt; });
      // scroll 2
      const m = ease(seg(p, 0.52, 0.86)), k = 1 - m;
      // will-change only while the logo moves: a promoted layer is painted once at its first size and then stretched, which made
      // the big logo (and the fine flower and leaves) look soft. At rest it is drawn sharp at its real size.
      logo.style.willChange = p > 0.5 && p < 0.88 ? 'transform' : 'auto';
      logo.style.transform = 'translate(' + (S.x * k).toFixed(2) + 'px,' + (S.y * k).toFixed(2) + 'px) scale(' + (1 + (S.s - 1) * k).toFixed(4) + ')';
      root.style.setProperty('--i2n', outC(seg(p, 0.6, 0.86)).toFixed(3));
      // the copy fades in after the logo has (almost) landed, so the two never overlap on tablets held upright
      const c = seg(p, 0.78, 0.97); copy.style.opacity = c.toFixed(3); copy.style.transform = 'translateY(' + ((1 - outC(c)) * 24).toFixed(1) + 'px)';
      copy.style.pointerEvents = c > 0.6 ? 'auto' : 'none';
      if (p >= 1) settle(true);
    };
    // No automatic glide between the stops (Kostas 2026-12-15): the intro follows the scroll exactly, wherever it stops.
    let raf = 0;
    const frame = () => { raf = 0; read(); draw(); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, {passive: true});
    // Collect the logo animations again on every layout pass: in WebKit (iPhone) the CSS animations sometimes did not exist yet
    // when this script first ran, so they were never paused and the logo played by itself over WELCOME with no scroll at all.
    const grab = () => { if (done) return; anims = logo.getAnimations({subtree: true}); anims.forEach(a => a.pause()); };
    const relayout = () => { grab(); measure(); build(); lp = -2; read(); draw(); };
    new ResizeObserver(relayout).observe(stage);
    if (document.fonts) document.fonts.ready.then(relayout);
    relayout();
    // show the page once WELCOME is drawn in Manrope (or after 800 ms at most, if the font is slow)
    Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 800))]).then(() => requestAnimationFrame(() => { relayout(); reveal(); }));
  } else reveal();
}
