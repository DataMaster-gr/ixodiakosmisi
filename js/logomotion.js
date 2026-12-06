// Logo intro on the hero banner (test page). It plays on its own once the pictures are ready (about 6 s);
// add ?scroll to the address to get the older scroll-driven version, where the scroll position drives it. The banner is shown first without its logo (plate.jpg);
// the logo parts, cut from the same picture, play on top of it: the headphones drop in from above, the centre wave pulses,
// the side waves and sparks flicker on, the name arrives, and everything settles into the real banner image.
{
  const sec = document.querySelector('.lgm');
  if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stage = sec.querySelector('.lgm-stage'), frame = sec.querySelector('.lgm-frame'), L = k => sec.querySelector('.lgm-' + k);
    const hp = L('hp'), wc = L('wc'), wl = L('wl'), wr = L('wr'), name = L('tx'), fin = L('final'), glow = L('glow'), scrim = L('scrim'), txt = L('copy'), hint = L('hint');
    const sparks = [...sec.querySelectorAll('.lgm-sparks i')];
    const hd = document.querySelector('header'); const navh = () => { if (hd) sec.style.setProperty('--navh', hd.offsetHeight + 'px'); }; navh(); addEventListener('resize', navh);
    const auto = !/[?&]scroll\b/.test(location.search);
    sec.classList.add('js'); if (auto) sec.classList.add('auto');
    // the picture covers the stage, but never grows so much that the name is cut off at the sides; on a tall phone it sits at the top
    let lift = 0;
    const fit = () => {
      const sw = stage.clientWidth, sh = stage.clientHeight, w = Math.min(Math.max(sw, sh * 1.5), sw / 0.66), h = w * 933 / 1400, short = h < sh - 4;
      const top = short ? (sh - h) * 0.3 : -(h - sh) * 0.18, ch = txt.offsetHeight;
      frame.style.width = w + 'px'; frame.style.left = ((sw - w) / 2) + 'px'; frame.style.top = top + 'px';
      frame.style.webkitMaskImage = frame.style.maskImage = short ? 'linear-gradient(180deg,transparent 0,#000 12%,#000 78%,transparent 100%)' : '';
      // at the end the picture moves up just enough for the headline and buttons to sit under the name
      lift = Math.max(0, Math.min(top + h * 0.6 - (sh - ch - 14), short ? top + h * 0.07 : h + top - sh));
      scrim.style.height = Math.min(sh, ch + 110) + 'px';
    };
    fit(); new ResizeObserver(fit).observe(stage);
    const clamp = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a));
    const outCubic = t => 1 - Math.pow(1 - t, 3), outBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), inOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    // on/off flicker tied to scroll position: mostly off at the start of its window, mostly on at the end, steady after it
    const flick = (p, a, b, seed) => { const t = seg(p, a, b); if (t <= 0) return 0; if (t >= 1) return 1; const n = Math.sin((t * 9 + seed) * 6.283) * .5 + .5; return n < t * 1.15 ? 1 : 0.12; };
    let p = 0, vis = true, raf = 0;
    const draw = now => {
      const t = now / 1000;
      // 1. headphones come down from above and land with a small bounce
      const d = seg(p, 0.02, 0.36), land = outBack(d);
      hp.style.transform = 'translateY(' + ((land - 1) * 150).toFixed(2) + '%) rotate(' + ((1 - outCubic(d)) * -7).toFixed(2) + 'deg) scale(' + (1.1 - 0.1 * outCubic(d)).toFixed(3) + ')';
      hp.style.opacity = seg(p, 0.02, 0.1);
      // 2. centre wave draws in and pulses, calming down as the logo settles
      const w = seg(p, 0.33, 0.46), calm = 1 - seg(p, 0.6, 0.84);
      wc.style.opacity = w; wc.style.clipPath = 'inset(0 ' + ((1 - inOut(w)) * 50).toFixed(1) + '% 0 ' + ((1 - inOut(w)) * 50).toFixed(1) + '%)';
      wc.style.transform = 'scaleY(' + (1 + calm * (0.5 * Math.sin(p * 70) + 0.22 * Math.sin(t * 7))).toFixed(3) + ')';
      // 3. side waves shoot out of the ear cups, pulse a little and flicker like lights being switched on
      const sl = seg(p, 0.44, 0.64), sr = seg(p, 0.48, 0.68);
      wl.style.clipPath = 'inset(0 0 0 ' + ((1 - outCubic(sl)) * 100).toFixed(1) + '%)'; wr.style.clipPath = 'inset(0 ' + ((1 - outCubic(sr)) * 100).toFixed(1) + '% 0 0)';
      wl.style.transform = 'scaleY(' + (1 + calm * 0.16 * Math.sin(p * 60 + 1)).toFixed(3) + ')'; wr.style.transform = 'scaleY(' + (1 + calm * 0.16 * Math.sin(p * 60 + 2.4)).toFixed(3) + ')';
      const out = 1 - seg(p, 0.88, 0.94);   // once the real banner is fully in, the cut-out copies leave so the picture is exactly the original
      wl.style.opacity = flick(p, 0.44, 0.78, 0.13) * out; wr.style.opacity = flick(p, 0.48, 0.8, 0.57) * out; wc.style.opacity = w * out;
      sparks.forEach((s, i) => { const a = 0.4 + (i % 7) * 0.05, on = flick(p, a, a + 0.22, i * 0.37), gone = 1 - seg(p, 0.78, 0.88); s.style.opacity = (on * gone * (0.65 + 0.35 * Math.sin(t * (5 + i % 4) + i))).toFixed(2); s.style.transform = 'scale(' + (0.6 + on * (0.6 + 0.4 * Math.sin(p * 40 + i))).toFixed(2) + ')'; });
      // 4. the name arrives, then one soft flash as the stage lights come up and everything locks into the real banner
      const n = seg(p, 0.58, 0.76);
      name.style.opacity = n * out; name.style.transform = 'translateY(' + ((1 - outCubic(n)) * 22).toFixed(1) + '%)';
      const f = seg(p, 0.76, 0.9); glow.style.opacity = (Math.sin(f * Math.PI) * 0.8).toFixed(2);
      fin.style.opacity = inOut(seg(p, 0.76, 0.88)); hp.style.visibility = p >= 0.94 ? 'hidden' : '';
      // 5. headline and buttons
      const c = seg(p, 0.9, 0.99); txt.style.opacity = c; scrim.style.opacity = c; txt.style.transform = 'translateY(' + ((1 - c) * 18).toFixed(1) + 'px)'; txt.style.pointerEvents = c > 0.6 ? 'auto' : 'none'; frame.style.transform = 'translateY(' + (-lift * inOut(seg(p, 0.86, 0.97))).toFixed(1) + 'px)';
      hint.style.opacity = 1 - seg(p, 0, 0.06);
    };
    // autoplay: the clock drives p from 0 to 1 once the plate and the logo parts are loaded (or after 2.5 s at the latest);
    // the clock only runs while the banner is on screen, so it is not used up off screen or in a background tab
    const DUR = 6000; let t0 = -1, last = 0, started = !auto;
    const read = auto ? now => { if (!started) return; if (t0 < 0) t0 = now; else if (now - last > 200) t0 += now - last - 16; last = now; p = clamp((now - t0) / DUR); }
      : () => { const r = sec.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0; p = clamp(clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight)) / 0.9); };
    const loop = now => { read(now); draw(now); if (vis) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(sec);
    read(performance.now()); draw(0);
    if (auto) {
      const imgs = [...sec.querySelectorAll('.lgm-plate,.lgm-l')].map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve());
      Promise.race([Promise.all(imgs), new Promise(r => setTimeout(r, 2500))]).then(() => { started = true; });
    }
  }
}
