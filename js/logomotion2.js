// Minimal logo intro (test page index-logo2.html), on the client's plain logo picture. It plays on its own once the
// pictures are ready (about 6.5 s): the background comes up, the headphones settle in, the inner wave draws and beats,
// the side waves shoot out of the ear cups and flicker on with the sparks, EVENTS lights up, the name is written in
// from left to right, and one soft flash of light. Headline and buttons come last. The parts stay
// in place at the end: nothing is swapped and nothing moves.
{
  const sec = document.querySelector('.lg2');
  if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stage = sec.querySelector('.lgm-stage'), frame = sec.querySelector('.lgm-frame'), q = s => sec.querySelector(s);
    const plate = q('.lgm-plate'), glow = q('.lgm-glow'), scrim = q('.lgm-scrim'), txt = q('.lgm-copy');
    const hp = q('.lg2-hp'), wi = q('.lg2-wi'), ev = q('.lg2-ev'), wl = q('.lg2-wl'), wr = q('.lg2-wr'), sp = q('.lg2-sp'), name = q('.lg2-tx');
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    sec.classList.add('js', 'auto');
    const AR = 1106 / 710;
    // the picture sits in the middle of the stage, at most 92% of its height and 1250px wide (the picture is 2212px wide),
    // never so wide that the name (74% of its width) is cut off at the sides; its edges fade into the stage colour
    let lift = 0;
    const fit = () => {
      const sw = stage.clientWidth, sh = stage.clientHeight;
      // the drawing (sparks down to the bottom of the name) spans about 18% to 72% of the picture's height and has to stay above
      // the headline and buttons; on short screens the picture shrinks for that, and if it would get too small the lead text is dropped
      const free = ch => Math.min(sw / 0.8, Math.max(sw, (sh - ch * 0.5) * AR * 0.92), 1250, sh * AR * 0.92 > sw ? sw / 0.8 : 1250);
      const size = ch => Math.min(free(ch), (sh - ch - 18) / 0.54 * AR);
      sec.classList.remove('tight');
      let ch = txt.offsetHeight, w = size(ch);
      if (w < free(ch) * 0.85) { sec.classList.add('tight'); ch = txt.offsetHeight; w = size(ch); }
      w = Math.max(w, Math.min(sw, 1250) * 0.42); const h = w / AR;
      const top = h < sh ? (sh - h) * 0.3 : -(h - sh) * 0.3;
      const fx = w > sw + 4 ? '' : 'linear-gradient(90deg,transparent 0,#000 20%,#000 80%,transparent 100%),';
      frame.style.webkitMaskImage = frame.style.maskImage = fx + 'linear-gradient(180deg,transparent 0,#000 14%,#000 86%,transparent 100%)';
      frame.style.webkitMaskComposite = 'source-in'; frame.style.maskComposite = 'intersect';
      // on screens wider than the picture its own background would show as a faint box: that layer alone fades out round
      plate.style.webkitMaskImage = plate.style.maskImage = fx ? 'radial-gradient(ellipse 50% 50% at 50% 48%,#000 35%,transparent 95%)' : '';
      // the picture sits high enough for the headline and buttons to fit under the name
      lift = Math.max(0, Math.min(top + h * 0.74 - (sh - ch - 16), top + h * 0.18));
      // the picture sits where it ends from the very start, so nothing moves when the intro finishes
      frame.style.width = w + 'px'; frame.style.left = ((sw - w) / 2) + 'px'; frame.style.top = (top - lift) + 'px';
      scrim.style.height = Math.min(sh, ch + 24) + 'px';   // only behind the headline and buttons, never over the name
    };
    fit(); new ResizeObserver(fit).observe(stage);
    const clamp = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
    const outCubic = t => 1 - Math.pow(1 - t, 3), outBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), inOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    // lights being switched on: mostly off at the start of the window, mostly on at its end, steady after it
    const flick = (p, a, b, seed) => { const t = seg(p, a, b); if (t <= 0) return 0; if (t >= 1) return 1; const n = Math.sin((t * 9 + seed) * 6.283) * .5 + .5; return n < t * 1.15 ? 1 : 0.12; };
    // a heartbeat-like pulse for the waves (two quick beats, then rest), in step with the clock
    const beat = t => { const x = (t * 1.6) % 1; return Math.exp(-Math.pow((x - 0.08) / 0.04, 2)) + 0.6 * Math.exp(-Math.pow((x - 0.24) / 0.04, 2)); };
    let p = 0, vis = true, raf = 0;
    const draw = now => {
      const t = now / 1000, calm = 1 - seg(p, 0.74, 0.9), b = beat(t) * calm;
      plate.style.opacity = (0.25 + 0.75 * outCubic(seg(p, 0, 0.12))).toFixed(3);
      // 1. headphones settle in from slightly above
      const d = seg(p, 0.04, 0.3);
      hp.style.opacity = seg(p, 0.04, 0.14);
      hp.style.transform = 'translateY(' + ((outBack(d) - 1) * 28).toFixed(2) + '%) scale(' + (1.08 - 0.08 * outCubic(d)).toFixed(3) + ')';
      // 2. the inner wave draws out from the centre and beats
      const w = seg(p, 0.26, 0.4), wv = (1 - inOut(w)) * 50;
      wi.style.opacity = w; wi.style.clipPath = 'inset(0 ' + wv.toFixed(1) + '% 0 ' + wv.toFixed(1) + '%)';
      wi.style.transform = 'scaleY(' + (1 + 0.35 * b).toFixed(3) + ')';
      // 3. side waves shoot out of the ear cups, flicker on and beat with the inner wave
      const sl = seg(p, 0.34, 0.54), sr = seg(p, 0.36, 0.56);
      wl.style.clipPath = 'inset(0 0 0 ' + ((1 - outCubic(sl)) * 100).toFixed(1) + '%)'; wr.style.clipPath = 'inset(0 ' + ((1 - outCubic(sr)) * 100).toFixed(1) + '% 0 0)';
      wl.style.opacity = flick(p, 0.34, 0.62, 0.13); wr.style.opacity = flick(p, 0.36, 0.64, 0.57);
      wl.style.transform = wr.style.transform = 'scaleY(' + (1 + 0.22 * b).toFixed(3) + ')';
      sp.style.opacity = (flick(p, 0.44, 0.7, 0.31) * (1 - 0.3 * calm * (0.5 + 0.5 * Math.sin(t * 6)))).toFixed(3);
      // 4. EVENTS lights up
      const e = seg(p, 0.5, 0.64);
      ev.style.opacity = flick(p, 0.5, 0.64, 0.8) * e; ev.style.transform = 'translateY(' + ((1 - outCubic(e)) * 30).toFixed(1) + '%)';
      // 5. the name is written in from left to right behind a soft edge
      const n = inOut(seg(p, 0.58, 0.8)), edge = (n * 130 - 15).toFixed(1);
      name.style.webkitMaskImage = name.style.maskImage = 'linear-gradient(90deg,#000 ' + edge + '%,transparent ' + (+edge + 15) + '%)';
      name.style.opacity = seg(p, 0.58, 0.62); name.style.transform = 'translateY(' + ((1 - outCubic(seg(p, 0.58, 0.8))) * 10).toFixed(1) + '%)';
      // 6. one soft flash; the parts stay exactly where they are
      const f = seg(p, 0.78, 0.92); glow.style.opacity = (Math.sin(f * Math.PI) * 0.6).toFixed(3);
      // 7. headline and buttons
      const c = seg(p, 0.88, 0.99); txt.style.opacity = c; scrim.style.opacity = c; txt.style.transform = 'translateY(' + ((1 - c) * 18).toFixed(1) + 'px)'; txt.style.pointerEvents = c > 0.6 ? 'auto' : 'none';
    };
    // the clock starts once the plate and the logo parts are decoded (2.5 s at the latest) and only runs while the banner
    // is on screen, so the intro is not used up off screen or in a background tab
    const DUR = 6500; let t0 = -1, last = 0, started = false;
    const read = now => { if (!started) return; if (t0 < 0) t0 = now; else if (now - last > 200) t0 += now - last - 16; last = now; p = clamp((now - t0) / DUR); };
    const loop = now => { read(now); draw(now); if (vis && p < 1) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis && p < 1) raf = requestAnimationFrame(loop); }).observe(sec);
    draw(0);
    const imgs = [...sec.querySelectorAll('.lgm-plate,.lgm-l')].map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve());
    // web fonts change the height of the headline, which sets where the picture sits: place it once they are in, before the clock starts
    if (document.fonts) imgs.push(document.fonts.ready.then(fit));
    Promise.race([Promise.all(imgs), new Promise(r => setTimeout(r, 2500))]).then(() => { fit(); started = true; });
  }
}
