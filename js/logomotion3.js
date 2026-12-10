// Logo intro, scroll version (test page index-logo3.html), on the client's plain logo picture with the parts of index-logo2.
// The visitor's scroll drives it. It opens on "WELCOME / Καλώς ήλθατε" over the dimmed background, with a clear scroll cue.
// On the first scroll the words crumble into dust that drifts away; the background comes up, the headphones settle in, the
// electric pulse (the moving cardiogram of divider D, canvas.ecg-pulse, drawn by main.js on a permanent loop) lights up
// behind the headphones, EVENTS lights up, the name is written in from left to right,
// then the headline and buttons. Scrolling back up plays it backwards. The static cardiograms of the picture are not used.
{
  const sec = document.querySelector('.lg3');
  if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stage = sec.querySelector('.lgm-stage'), frame = sec.querySelector('.lgm-frame'), q = s => sec.querySelector(s);
    const plate = q('.lgm-plate'), scrim = q('.lgm-scrim'), txt = q('.lgm-copy'), hint = q('.lg3-hint');
    const hp = q('.lg2-hp'), ev = q('.lg2-ev'), name = q('.lg2-tx'), pulse = q('.lg3-pulse'), wc = q('.lg3-welcome');
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    sec.classList.add('js');
    const AR = 1106 / 710;
    // the picture: same placement as index-logo2 (middle of the stage, at most 1250px wide, edges fading into the stage colour)
    const fit = () => {
      const sw = stage.clientWidth, sh = stage.clientHeight, ch = txt.offsetHeight;
      const w = Math.min(sw / 0.8, Math.max(sw, (sh - ch * 0.5) * AR * 0.92), 1250, sh * AR * 0.92 > sw ? sw / 0.8 : 1250), h = w / AR;
      const top = h < sh ? (sh - h) * 0.3 : -(h - sh) * 0.3;
      const fx = w > sw + 4 ? '' : 'linear-gradient(90deg,transparent 0,#000 20%,#000 80%,transparent 100%),';
      frame.style.webkitMaskImage = frame.style.maskImage = fx + 'linear-gradient(180deg,transparent 0,#000 14%,#000 86%,transparent 100%)';
      frame.style.webkitMaskComposite = 'source-in'; frame.style.maskComposite = 'intersect';
      const lift = Math.max(0, Math.min(top + h * 0.74 - (sh - ch - 8), top + h * 0.18));
      frame.style.width = w + 'px'; frame.style.left = ((sw - w) / 2) + 'px'; frame.style.top = (top - lift) + 'px';
      scrim.style.height = Math.min(sh, ch + 24) + 'px';
    };

    // ---- the welcome words, and the dust they crumble into ----
    const wx = wc.getContext('2d');
    let WW = 0, WH = 0, dpr = 1, crisp = null, parts = [], bx0 = 0, bx1 = 1;
    const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const words = c => {
      const f = Math.round(Math.min(WW * 0.105, WH * 0.15, 118)), cy = WH * 0.46, cx = WW / 2;
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.shadowColor = 'rgba(90,160,255,.55)'; c.shadowBlur = f * 0.28;
      c.font = '500 ' + Math.round(f * 0.24) + "px 'Inter Tight', sans-serif"; if ('letterSpacing' in c) c.letterSpacing = Math.round(f * 0.12) + 'px';
      c.fillStyle = '#bcd3ff'; c.fillText('WELCOME', cx + (('letterSpacing' in c) ? f * 0.06 : 0), cy - f * 0.72);
      if ('letterSpacing' in c) c.letterSpacing = '0px';
      c.font = '400 ' + f + "px 'Noto Serif Display', Georgia, serif";
      const g = c.createLinearGradient(0, cy - f, 0, cy + f * 0.2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9dcff');
      c.fillStyle = g; c.fillText('Καλώς ήλθατε', cx, cy + f * 0.28);
      c.shadowBlur = 0;
    };
    const build = () => {
      const r = wc.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); WW = r.width; WH = r.height;
      wc.width = WW * dpr; wc.height = WH * dpr;
      crisp = document.createElement('canvas'); crisp.width = wc.width; crisp.height = wc.height;
      const cc = crisp.getContext('2d'); cc.setTransform(dpr, 0, 0, dpr, 0, 0); words(cc);
      // sample the words at 1x every 2px: each sample becomes one speck of dust
      const sm = document.createElement('canvas'); sm.width = Math.ceil(WW); sm.height = Math.ceil(WH);
      const sc = sm.getContext('2d', {willReadFrequently: true}); words(sc);
      const im = sc.getImageData(0, 0, sm.width, sm.height).data, st = WW < 600 ? 2 : 2; parts = []; bx0 = 1e9; bx1 = -1e9;
      for (let y = 0; y < sm.height; y += st) for (let x = 0; x < sm.width; x += st) {
        const i = (y * sm.width + x) * 4, a = im[i + 3]; if (a < 50) continue;
        const core = im[i] > 200 && im[i + 1] > 200;
        parts.push([x, y, a / 255, core]); if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      }
      parts.forEach((pt, i) => {   // per speck: when it lets go, which way it drifts, how far, how big
        const xn = (pt[0] - bx0) / Math.max(1, bx1 - bx0);
        pt.push(xn * 0.45 + rnd(i, 1) * 0.25, 60 + rnd(i, 2) * 220, -(30 + rnd(i, 3) * 170), rnd(i, 4) * 6.283, 0.8 + rnd(i, 5) * 1.6);
      });
    };
    // d = 0: the words as they are; d = 1: all gone. A ragged front sweeps from left to right: behind it the words are dust,
    // which lifts off, drifts up and to the right, swirls a little and fades; ahead of it the words are still whole.
    let lastD = -1;
    const welcome = d => {
      if (d === lastD) return; lastD = d;
      wx.setTransform(1, 0, 0, 1, 0, 0); wx.clearRect(0, 0, wc.width, wc.height);
      if (d >= 1 || !crisp) return;
      if (d <= 0) { wx.drawImage(crisp, 0, 0); return; }
      const front = d / 0.45, fx = (bx0 + (bx1 - bx0) * front) * dpr;
      // whole part, ahead of the front, with a soft edge
      wx.save(); wx.drawImage(crisp, 0, 0);
      const m = wx.createLinearGradient(fx - 30 * dpr, 0, fx + 10 * dpr, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000');
      wx.globalCompositeOperation = 'destination-in'; wx.fillStyle = m; wx.fillRect(0, 0, wc.width, wc.height); wx.restore();
      // dust, behind the front
      wx.setTransform(dpr, 0, 0, dpr, 0, 0); wx.globalCompositeOperation = 'lighter';
      for (let pass = 0; pass < 2; pass++) {
        wx.fillStyle = pass ? '#eef5ff' : 'rgb(120,175,255)';
        for (let i = 0; i < parts.length; i++) {
          const pt = parts[i]; if (pt[3] !== !!pass) continue;
          const [x, y, a, , th, vx, vy, ph, sz] = pt; if ((x - bx0) / Math.max(1, bx1 - bx0) * 0.45 > d) continue;   // still ahead of the front
          const l = Math.max(0, Math.min(1, (d - th) / 0.3)); if (l >= 1) continue;
          const e = l * l, sw = Math.sin(ph + l * 5) * 14 * e;
          wx.globalAlpha = a * Math.pow(1 - l, 1.3) * (l > 0 ? 1.15 : 1);
          const s = sz * (1 - 0.5 * l) + (l > 0 ? 0 : 0.6);
          wx.fillRect(x + vx * e + sw, y + vy * e + Math.cos(ph + l * 4) * 8 * e, s, s);
        }
      }
      wx.globalAlpha = 1; wx.globalCompositeOperation = 'source-over';
    };

    // ---- stars (only with ?stars, for comparison): drawn, not a picture. Fine points and a few four-point sparkles
    // around the headphones, each one coming on at its own moment of the scroll and twinkling slowly after that ----
    const sc = q('.lg3-stars'), STARS = /[?&]stars\b/.test(location.search) && sc;
    let sx = null, SW = 0, SH = 0, sdpr = 1, field = [];
    if (STARS) {
      sec.classList.add('stars'); sx = sc.getContext('2d');
      // fixed layout in frame fractions, kept out of the headphones, EVENTS and the name
      const keep = (x, y) => !(x > 0.29 && x < 0.71 && y > 0.17 && y < 0.6) && !(y > 0.58 && y < 0.75 && x > 0.1 && x < 0.9);
      for (let i = 0, n = 0; n < 64 && i < 2000; i++) {
        const x = 0.04 + rnd(i, 7) * 0.92, y = 0.1 + rnd(i, 8) * 0.8; if (!keep(x, y)) continue;
        const big = n % 9 === 0;
        field.push({x, y, big, r: big ? 6 + rnd(i, 9) * 5 : 0.5 + rnd(i, 9) * 0.9, on: rnd(i, 10) * 0.85, ph: rnd(i, 11) * 6.283,
          sp: 0.5 + rnd(i, 12) * 1.1, c: ['#ffffff', '#dfe9ff', '#a9c6ff'][Math.floor(rnd(i, 13) * 3)]});
        n++;
      }
    }
    const sizeStars = () => { if (!STARS) return; const r = sc.getBoundingClientRect(); sdpr = Math.min(devicePixelRatio || 1, 2); SW = r.width; SH = r.height; sc.width = SW * sdpr; sc.height = SH * sdpr; };
    const sparkle = (x, y, r) => {   // four thin rays with a tapered waist, and a small round core
      sx.beginPath();
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, b = a + Math.PI / 4, w = r * 0.13;
        sx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); sx.lineTo(x + Math.cos(b) * w, y + Math.sin(b) * w); }
      sx.closePath(); sx.fill(); sx.beginPath(); sx.arc(x, y, r * 0.16, 0, 6.283); sx.fill();
    };
    const stars = (s, t) => {
      if (!STARS) return;
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, sc.width, sc.height); if (s <= 0) return;
      sx.setTransform(sdpr, 0, 0, sdpr, 0, 0); const k = Math.max(0.55, Math.min(1, SW / 1100));
      for (const st of field) {
        const a = clamp((s - st.on) / 0.15); if (a <= 0) continue;
        const tw = 0.55 + 0.45 * Math.sin(t * st.sp + st.ph);
        sx.globalAlpha = a * (st.big ? 0.5 + 0.5 * tw : 0.35 + 0.65 * tw); sx.fillStyle = st.c;
        if (st.big) sparkle(st.x * SW, st.y * SH, st.r * k * (0.8 + 0.2 * tw));
        else { sx.beginPath(); sx.arc(st.x * SW, st.y * SH, st.r * Math.max(0.8, k), 0, 6.283); sx.fill(); }
      }
      sx.globalAlpha = 1;
    };

    const clamp = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
    const outCubic = t => 1 - Math.pow(1 - t, 3), outBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), inOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const flick = (p, a, b, seed) => { const t = seg(p, a, b); if (t <= 0) return 0; if (t >= 1) return 1; const n = Math.sin((t * 9 + seed) * 6.283) * .5 + .5; return n < t * 1.15 ? 1 : 0.12; };
    let p = 0, vis = true, raf = 0;
    const draw = now => {
      const t = now / 1000;
      // 0. welcome: whole at the top, crumbles to dust over the first stretch of scrolling; the scroll cue leaves at once
      welcome(seg(p, 0.02, 0.2));
      hint.style.opacity = (1 - seg(p, 0, 0.035)).toFixed(3); hint.style.visibility = p > 0.04 ? 'hidden' : '';
      plate.style.opacity = (0.32 + 0.68 * outCubic(seg(p, 0.1, 0.3))).toFixed(3);
      // 1. headphones settle in from slightly above
      const d = seg(p, 0.18, 0.42);
      hp.style.opacity = seg(p, 0.18, 0.28);
      hp.style.transform = 'translateY(' + ((outBack(d) - 1) * 28).toFixed(2) + '%) scale(' + (1.08 - 0.08 * outCubic(d)).toFixed(3) + ')';
      // 2. the electric pulse comes on behind them (it keeps running from here on)
      pulse.style.opacity = flick(p, 0.38, 0.52, 0.21);
      stars(seg(p, 0.42, 0.66), t);
      // 3. EVENTS lights up
      const e = seg(p, 0.5, 0.62);
      ev.style.opacity = flick(p, 0.5, 0.62, 0.8) * e; ev.style.transform = 'translateY(' + ((1 - outCubic(e)) * 30).toFixed(1) + '%)';
      // 4. the name is written in from left to right behind a soft edge
      const n = inOut(seg(p, 0.56, 0.78)), edge = (n * 130 - 15).toFixed(1);
      name.style.webkitMaskImage = name.style.maskImage = 'linear-gradient(90deg,#000 ' + edge + '%,transparent ' + (+edge + 15) + '%)';
      name.style.opacity = seg(p, 0.56, 0.6); name.style.transform = 'translateY(' + ((1 - outCubic(seg(p, 0.56, 0.78))) * 10).toFixed(1) + '%)';
      // 5. headline and buttons
      const c = seg(p, 0.86, 0.97); txt.style.opacity = c; scrim.style.opacity = c; txt.style.transform = 'translateY(' + ((1 - c) * 18).toFixed(1) + 'px)'; txt.style.pointerEvents = c > 0.6 ? 'auto' : 'none';
    };
    const read = () => { const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0; p = clamp(clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight)) / 0.92); };
    const loop = now => { read(); draw(now); if (vis) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(sec);
    const relayout = () => { fit(); build(); sizeStars(); lastD = -1; read(); draw(performance.now()); };
    fit(); new ResizeObserver(relayout).observe(stage);
    // the words are drawn with the web fonts: draw them again once the fonts are in
    if (document.fonts) document.fonts.ready.then(relayout);
    relayout();
  }
}
